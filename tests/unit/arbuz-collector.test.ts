import { describe, expect, it } from "vitest";
import {
  acceptVerifiedProduct,
  isCityUrl,
  isNotFoundStatus,
  isOutOfStock,
  parseEmbeddedProducts,
  parseProductJsonLd,
  verifyCityCatalogHtml,
  type ArbuzProduct,
} from "../../scripts/collect-arbuz-prices";
import { GROCERY_GROUPS, matchesGroup } from "../../scripts/lib/grocery-match";
import {
  extractDesktopConsumerKey,
  parseCitiesPayload,
  pickCityAddress,
} from "../../scripts/lib/arbuz-session";

const listingHtml = `
<div is="product-item"
  :product="{&quot;id&quot;:&quot;190079&quot;,&quot;name&quot;:&quot;Картофель кг&quot;,&quot;uri&quot;:&quot;\\/ru\\/almaty\\/catalog\\/item\\/190079-kartofel_kg&quot;,&quot;measure&quot;:&quot;кг&quot;,&quot;priceActual&quot;:229,&quot;isAvailable&quot;:true}">
</div>
<div is="product-item"
  :product="{&quot;id&quot;:&quot;1&quot;,&quot;name&quot;:&quot;Картофель фри кг&quot;,&quot;uri&quot;:&quot;\\/ru\\/astana\\/catalog\\/item\\/1&quot;,&quot;measure&quot;:&quot;кг&quot;,&quot;priceActual&quot;:100,&quot;isAvailable&quot;:true}">
</div>
`;

const productLd = `
<script type="application/ld+json">
{
  "@type":"Product",
  "name": "Картофель кг",
  "offers": {
    "@type": "Offer",
    "url": "https://arbuz.kz/ru/almaty/catalog/item/190079-kartofel_kg",
    "priceCurrency": "KZT",
    "price": 229,
    "availability": "https://schema.org/InStock"
  }
}
</script>
`;

const listing = (overrides: Partial<ArbuzProduct> = {}): ArbuzProduct => ({
  id: "190079",
  name: "Картофель кг",
  price: 229,
  unit: "кг",
  available: true,
  uri: "/ru/almaty/catalog/item/190079-kartofel_kg",
  citySlug: "almaty",
  ...overrides,
});

describe("Arbuz collector parsing and city checks", () => {
  it("parses embedded listing products and drops the other city", () => {
    const products = parseEmbeddedProducts(listingHtml, "almaty");
    expect(products).toHaveLength(1);
    expect(products[0]?.id).toBe("190079");
    expect(products[0]?.price).toBe(229);
    expect(products[0]?.unit).toBe("кг");
  });

  it("parses JSON-LD shelf price and availability", () => {
    const parsed = parseProductJsonLd(productLd);
    expect(parsed.price).toBe(229);
    expect(parsed.offerUrl).toContain("/ru/almaty/");
    expect(parsed.availability).toContain("InStock");
  });

  it("treats 404 as not found and never accepts another city URL", () => {
    expect(isNotFoundStatus(404)).toBe(true);
    expect(isCityUrl("https://arbuz.kz/ru/almaty/catalog/item/190079", "almaty")).toBe(true);
    expect(isCityUrl("https://arbuz.kz/ru/astana/catalog/item/190079", "almaty")).toBe(false);
    expect(verifyCityCatalogHtml('<a href="/ru/almaty/catalog/cat/1">x</a>', "almaty")).toBe(true);
    expect(verifyCityCatalogHtml('{"uri":"\\/ru\\/almaty\\/catalog\\/cat\\/1"}', "almaty")).toBe(
      true,
    );
    expect(verifyCityCatalogHtml('<a href="/ru/astana/catalog/cat/1">x</a>', "almaty")).toBe(false);
  });

  it("reads public city ids and rejects an address from the other city", () => {
    expect(
      parseCitiesPayload({
        data: [
          { id: "21", name: "Алматы" },
          { id: "10432", name: "Астана" },
        ],
      }),
    ).toEqual([
      { id: "21", name: "Алматы" },
      { id: "10432", name: "Астана" },
    ]);
    expect(
      extractDesktopConsumerKey(
        '{"desktop":{"name":"arbuz-kz.web.desktop","key":"public-desktop-key"}}',
      ),
    ).toBe("public-desktop-key");
    const astana = {
      slug: "astana" as const,
      name: "Астана" as const,
      cityId: "10432",
      addressQuery: "Достык 9",
    };
    expect(
      pickCityAddress(
        [
          {
            name: "улица Достык, 9",
            description: "Алматы – улица Достык, 9",
            geopoint: [76.9, 43.2],
            cityId: "21",
            postCode: "",
            locality: "Алматы",
            storeId: 1,
          },
        ],
        astana,
      ),
    ).toBeNull();
    expect(
      pickCityAddress(
        [
          {
            name: "улица Достык, 9",
            description: "Астана – улица Достык, 9",
            geopoint: [71.42, 51.13],
            cityId: "10432",
            postCode: "010000",
            locality: "Астана",
            storeId: 11,
          },
        ],
        astana,
      )?.storeId,
    ).toBe(11);
  });

  it("rejects 404, city mismatch, and out-of-stock product pages", () => {
    const city = { slug: "almaty" as const, name: "Алматы" as const };
    expect(
      acceptVerifiedProduct(city, listing(), {
        status: 404,
        finalUrl: "https://arbuz.kz/ru/almaty/catalog/item/190079",
        name: null,
        price: null,
        availability: null,
        offerUrl: null,
      }),
    ).toBeNull();
    expect(
      acceptVerifiedProduct(city, listing(), {
        status: 200,
        finalUrl: "https://arbuz.kz/ru/astana/catalog/item/190079",
        name: "Картофель кг",
        price: 229,
        availability: "https://schema.org/InStock",
        offerUrl: "https://arbuz.kz/ru/astana/catalog/item/190079",
      }),
    ).toBeNull();
    expect(
      acceptVerifiedProduct(city, listing(), {
        status: 200,
        finalUrl: "https://arbuz.kz/ru/almaty/catalog/item/190079",
        name: "Картофель кг",
        price: 229,
        availability: "https://schema.org/OutOfStock",
        offerUrl: "https://arbuz.kz/ru/almaty/catalog/item/190079",
      }),
    ).toBeNull();
    expect(isOutOfStock("https://schema.org/OutOfStock", true)).toBe(true);
  });

  it("accepts a verified in-stock city product page", () => {
    const city = { slug: "almaty" as const, name: "Алматы" as const };
    const verified = acceptVerifiedProduct(city, listing(), {
      status: 200,
      finalUrl: "https://arbuz.kz/ru/almaty/catalog/item/190079-kartofel_kg",
      name: "Картофель кг",
      price: 229,
      availability: "https://schema.org/InStock",
      offerUrl: "https://arbuz.kz/ru/almaty/catalog/item/190079-kartofel_kg",
    });
    expect(verified?.price).toBe(229);
  });
});

describe("strict grocery matching", () => {
  const potato = GROCERY_GROUPS.find((group) => group.item === "Картофель")!;
  const bread = GROCERY_GROUPS.find((group) => group.item === "Хлеб")!;
  const salt = GROCERY_GROUPS.find((group) => group.item === "Соль")!;
  const milk = GROCERY_GROUPS.find((group) => group.item === "Молоко")!;

  it("rejects fries, flour, beans, and condensed milk", () => {
    expect(matchesGroup(potato, "Картофель фри galmart,вес")).toBe(false);
    expect(matchesGroup(bread, "Мука хлебопекарная 2 кг")).toBe(false);
    expect(matchesGroup(salt, "Фасоль Bonduelle 425 мл")).toBe(false);
    expect(matchesGroup(milk, "Молоко сгущенное 380 г")).toBe(false);
    expect(matchesGroup(milk, "Молоко Amiran детское 3,2% 230мл")).toBe(false);
    expect(
      matchesGroup(
        GROCERY_GROUPS.find((group) => group.item === "Яйца")!,
        "Яйцо пашот, шт",
      ),
    ).toBe(false);
    expect(
      matchesGroup(
        GROCERY_GROUPS.find((group) => group.item === "Макароны")!,
        "Приправа для макарон 30 г",
      ),
    ).toBe(false);
    expect(
      matchesGroup(
        GROCERY_GROUPS.find((group) => group.item === "Сыр")!,
        "Чипсы Fan сыр 65г",
      ),
    ).toBe(false);
    expect(
      matchesGroup(
        GROCERY_GROUPS.find((group) => group.item === "Кофе")!,
        "Шоколад Merci кофе, 100 г",
      ),
    ).toBe(false);
    expect(
      matchesGroup(
        GROCERY_GROUPS.find((group) => group.item === "Говядина")!,
        "Пюре детское ФрутоНяня говядина с черносливом 100 г",
      ),
    ).toBe(false);
  });

  it("rejects bundles and bulk packs for piece goods", () => {
    expect(matchesGroup(bread, "Набор хлебный 3 шт")).toBe(false);
    expect(
      matchesGroup(
        GROCERY_GROUPS.find((group) => group.item === "Рис")!,
        "Рис Дихан 4.8 кг",
      ),
    ).toBe(false);
  });

  it("accepts staple shelf products", () => {
    expect(matchesGroup(potato, "Картофель кг")).toBe(true);
    expect(matchesGroup(bread, "Хлеб Аксай Нан бездрожжевой пшеничный в упаковке, 200 г")).toBe(
      true,
    );
    expect(matchesGroup(milk, "Молоко FoodMaster 2,5% 1 л")).toBe(true);
  });
});
