import { parse } from "csv-parse/sync"
import { CSVNormalizer, productValidators } from "@medusajs/framework/utils"

import {
  decodeProductImportCsv,
  isMedusaId,
  sanitizeProductImportCsv,
} from "../sanitize-csv"

const HEADER = [
  "Product Id",
  "Product Handle",
  "Product Title",
  "Product Subtitle",
  "Product Description",
  "Product Status",
  "Product Thumbnail",
  "Product Weight",
  "Product Length",
  "Product Width",
  "Product Height",
  "Product HS Code",
  "Product Origin Country",
  "Product MID Code",
  "Product Material",
  "Shipping Profile Id",
  "Product Sales Channel 1",
  "Product Collection Id",
  "Product Type Id",
  "Product Tag 1",
  "Product Discountable",
  "Product External Id",
  "Variant Id",
  "Variant Title",
  "Variant SKU",
  "Variant Barcode",
  "Variant Allow Backorder",
  "Variant Manage Inventory",
  "Variant Weight",
  "Variant Length",
  "Variant Width",
  "Variant Height",
  "Variant HS Code",
  "Variant Origin Country",
  "Variant MID Code",
  "Variant Material",
  "Variant Price EUR",
  "Variant Price USD",
  "Variant Option 1 Name",
  "Variant Option 1 Value",
  "Product Image 1 Url",
  "Product Image 2 Url",
].join(",")

function wholesaleRow(overrides: Record<string, string> = {}): string {
  const values: Record<string, string> = {
    "Product Id": "",
    "Product Handle": "外贸测试商品标题一件代发-v1",
    "Product Title": "外贸测试商品标题一件代发",
    "Product Subtitle": "BrandX",
    "Product Description": "外贸测试商品标题一件代发\n\nBrand: BrandX | MOQ: 1",
    "Product Status": "published",
    "Product Thumbnail": "https://cbu01.alicdn.com/img/example.jpg",
    "Product Origin Country": "CN",
    "Product Type Id": "Adult Products",
    "Product Discountable": "TRUE",
    "Product External Id": "709527371507",
    "Variant SKU": "5237128856584",
    "Variant Allow Backorder": "FALSE",
    "Variant Manage Inventory": "TRUE",
    "Variant Origin Country": "CN",
    "Variant Price EUR": "6.0",
    "Variant Price USD": "8.4",
    "Variant Option 1 Name": "Specification",
    "Variant Option 1 Value": "规格:60ML",
    "Product Image 1 Url": "https://cbu01.alicdn.com/img/example.jpg",
    ...overrides,
  }
  return HEADER.split(",")
    .map((header) => csvCell(values[header] ?? ""))
    .join(",")
}

function csvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

describe("sanitizeProductImportCsv", () => {
  it("fills variant title, slugs handle, and clears fake ids", () => {
    const input = `${HEADER}\n${wholesaleRow()}\n`
    const result = sanitizeProductImportCsv(input, {
      salesChannelId: "sc_01TESTCHANNEL000000000000",
      shippingProfileId: "sp_01TESTSHIPPING00000000000",
    })

    expect(result.changed).toBe(true)
    expect(result.stats.filledVariantTitles).toBe(1)
    expect(result.stats.clearedProductIds).toBe(0)
    expect(result.stats.slugifiedHandles).toBe(1)

    const [row] = parse(result.csv, {
      columns: true,
      skip_empty_lines: true,
    }) as Record<string, string>[]

    expect(row["Product Handle"]).toBe("import-709527371507")
    expect(row["Variant Title"]).toBe("规格:60ML")
    expect(row["Product Type Id"]).toBe("")
    expect(row["Product Id"]).toBe("")
    expect(row["Product Sales Channel 1"]).toBe("sc_01TESTCHANNEL000000000000")
    expect(row["Shipping Profile Id"]).toBe("sp_01TESTSHIPPING00000000000")
    expect(row["Variant Allow Backorder"]).toBe("TRUE")
    expect(row["Product Status"]).toBe("draft")
    expect(result.stats.forcedDraft).toBe(1)
  })

  it("clears a handle stuffed into Product Id so import creates instead of updates", () => {
    const handle = "外贸测试商品标题一件代发-v1"
    const input = `${HEADER}\n${wholesaleRow({
      "Product Id": handle,
      "Variant Title": "规格:60ML",
    })}\n`
    const result = sanitizeProductImportCsv(input)

    const [row] = parse(result.csv, {
      columns: true,
      skip_empty_lines: true,
    }) as Record<string, string>[]

    expect(row["Product Id"]).toBe("")
    expect(result.stats.clearedProductIds).toBe(1)
    expect(isMedusaId(handle, "prod")).toBe(false)
  })

  it("leaves a real Medusa export row alone aside from optional channel fill", () => {
    const input = `${HEADER}\n${wholesaleRow({
      "Product Id": "prod_01M0TESTPRODUCT0000000000",
      "Product Handle": "aura-pebble",
      "Product Type Id": "ptyp_01M0TESTTYPE000000000000",
      "Variant Id": "variant_01M0TESTVARIANT00000000",
      "Variant Title": "Standard",
      "Product Sales Channel 1": "sc_01TESTCHANNEL000000000000",
      "Shipping Profile Id": "sp_01TESTSHIPPING00000000000",
      "Variant Allow Backorder": "FALSE",
    })}\n`
    const result = sanitizeProductImportCsv(input, {
      salesChannelId: "sc_01OTHERCHANNEL00000000000",
    })

    const [row] = parse(result.csv, {
      columns: true,
      skip_empty_lines: true,
    }) as Record<string, string>[]

    expect(row["Product Id"]).toBe("prod_01M0TESTPRODUCT0000000000")
    expect(row["Product Handle"]).toBe("aura-pebble")
    expect(row["Product Type Id"]).toBe("ptyp_01M0TESTTYPE000000000000")
    expect(row["Variant Id"]).toBe("variant_01M0TESTVARIANT00000000")
    expect(row["Product Sales Channel 1"]).toBe("sc_01TESTCHANNEL000000000000")
    expect(row["Variant Allow Backorder"]).toBe("FALSE")
    expect(row["Product Status"]).toBe("published")
    expect(result.stats.slugifiedHandles).toBe(0)
    expect(result.stats.clearedProductIds).toBe(0)
    expect(result.stats.forcedDraft).toBe(0)
  })

  it("produces rows Medusa CreateProduct will accept", () => {
    const input = `${HEADER}\n${wholesaleRow()}\n${wholesaleRow({
      "Product Handle": "另一件测试商品-v2",
      "Product Title": "另一件测试商品",
      "Product External Id": "758647650303",
      "Variant SKU": "5232935813220",
    })}\n`
    const result = sanitizeProductImportCsv(input, {
      salesChannelId: "sc_01TESTCHANNEL000000000000",
    })
    const records = parse(result.csv, {
      columns: true,
      skip_empty_lines: true,
    }) as Record<string, string>[]

    const normalized = records.map((row, index) =>
      CSVNormalizer.preProcess(row, index + 1)
    )
    const products = new CSVNormalizer(normalized).proccess()

    expect(Object.keys(products.toUpdate)).toHaveLength(0)
    expect(Object.keys(products.toCreate)).toEqual([
      "import-709527371507",
      "import-758647650303",
    ])

    for (const product of Object.values(products.toCreate)) {
      expect(() => productValidators.CreateProduct.parse(product)).not.toThrow()
    }
  })
})

describe("decodeProductImportCsv", () => {
  // gb18030 for 外贸测试 (Excel / 1688 default on Chinese Windows)
  const GB18030_TITLE = Buffer.from("cde2c3b3b2e2cad4", "hex")

  it("keeps UTF-8 Chinese intact", () => {
    const text = "外贸测试"
    expect(decodeProductImportCsv(Buffer.from(text, "utf8"))).toEqual({
      text,
      encoding: "utf-8",
    })
  })

  it("strips a UTF-8 BOM", () => {
    const text = "外贸测试"
    const bom = Buffer.from([0xef, 0xbb, 0xbf])
    const decoded = decodeProductImportCsv(
      Buffer.concat([bom, Buffer.from(text, "utf8")])
    )
    expect(decoded.encoding).toBe("utf-8")
    expect(decoded.text).toBe(text)
  })

  it("decodes GB18030 bytes as Chinese and sanitizer keeps the title", () => {
    const csvGbk = Buffer.concat([
      Buffer.from(
        "Product Handle,Product Title,Variant Title,Product Status,Product External Id\n",
        "ascii"
      ),
      GB18030_TITLE,
      Buffer.from(",", "ascii"),
      GB18030_TITLE,
      Buffer.from(",,published,709527371507\n", "ascii"),
    ])

    const decoded = decodeProductImportCsv(csvGbk)
    expect(decoded.encoding).toBe("gb18030")
    expect(decoded.text).toContain("外贸测试")

    const result = sanitizeProductImportCsv(decoded.text, {
      salesChannelId: "sc_01TESTCHANNEL000000000000",
    })
    const [row] = parse(result.csv, {
      columns: true,
      skip_empty_lines: true,
    }) as Record<string, string>[]

    expect(row["Product Title"]).toBe("外贸测试")
    expect(row["Product Handle"]).toBe("import-709527371507")
    expect(row["Product Status"]).toBe("draft")
  })
})
