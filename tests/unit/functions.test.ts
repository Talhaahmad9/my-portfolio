import { describe, expect, test, vi } from "vitest";
import { detectFileType } from "@/lib/file-type";
import { getDownloadFilename } from "@/lib/getDownloadFilename";
import { toJsonLd } from "@/lib/json-ld";
import { normalizeIp } from "@/lib/login-limit";

// login-limit imports the database module, which needs a URI just to load.
vi.mock("@/lib/db/mongo", () => ({ connectDB: vi.fn() }));
vi.mock("@/lib/db/models/LoginAttempt", () => ({ LoginAttemptModel: {} }));

describe("normalizeIp", () => {
  test.each([
    [" 203.0.113.7 ", "203.0.113.7"],
    ["", "unknown"],
    ["2001:DB8:1:2:3:4:5:6", "2001:db8:1:2::/64"],
    ["2001:db8::1", "2001:db8:0:0::/64"],
    ["fe80::1%eth0", "fe80:0:0:0::/64"],
    ["::ffff:192.0.2.128", "192.0.2.128"],
  ])("turns %j into %s", (raw, expected) => {
    expect(normalizeIp(raw)).toBe(expected);
  });
});

describe("detectFileType", () => {
  const bytes = (text: string) => Buffer.from(text, "latin1");
  const ftyp = (brands: string) => {
    const box = bytes(`\0\0\0\0ftyp${brands}`);
    box.writeUInt32BE(box.length, 0);
    return box;
  };

  test.each([
    ["JPEG", bytes("\xFF\xD8\xFF\xE0"), "image/jpeg"],
    ["PNG", bytes("\x89PNG\r\n\x1A\n"), "image/png"],
    ["WebP", bytes("RIFF\0\0\0\0WEBP"), "image/webp"],
    ["PDF", bytes("%PDF-1.7"), "application/pdf"],
    ["AVIF major brand", ftyp("avif\0\0\0\0"), "image/avif"],
    ["AVIF compatible brand", ftyp("mif1\0\0\0\0avif"), "image/avif"],
    ["another ftyp file", ftyp("isom\0\0\0\0mp41"), null],
    ["text", bytes("<svg></svg>"), null],
    ["an empty file", bytes(""), null],
  ])("reads %s", (_name, buffer, expected) => {
    expect(detectFileType(buffer)).toBe(expected);
  });
});

describe("getDownloadFilename", () => {
  test("uses the label first", () => {
    expect(getDownloadFilename("Talha Ahmad CV.pdf", "https://r2.invalid/x.pdf")).toBe("talha-ahmad-cv.pdf");
  });

  test("falls back to the file name, without its timestamp", () => {
    expect(getDownloadFilename("###", "https://r2.invalid/resume/1780809076002-My-Resume.PDF")).toBe("my-resume.pdf");
  });

  test.each([[null, null], ["", "not a url"]])("falls back to resume.pdf", (label, url) => {
    expect(getDownloadFilename(label, url)).toBe("resume.pdf");
  });
});

describe("toJsonLd", () => {
  test("cannot close the script tag, and keeps the data", () => {
    const data = { name: "</script><script>alert(1)</script>" };
    const json = toJsonLd(data);
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual(data);
  });
});
