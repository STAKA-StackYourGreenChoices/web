export function safeNext(value: string | undefined) {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")
    ? value : "/wardrobe";
}
