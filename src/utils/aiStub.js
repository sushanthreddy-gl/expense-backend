
export async function suggestCategory(description) {
  if (!description) return "Uncategorized";
  const text = description.toLowerCase();
  if (text.match(/\b(food|pizza|burger|restaurant|cafe|dinner|lunch|coffee)\b/)) return "Food";
  if (text.match(/\b(uber|taxi|cab|flight|bus|train|airport|travel)\b/)) return "Travel";
  if (text.match(/\b(grocery|supermarket|grocery)\b/)) return "Grocery";
  if (text.match(/\b(rent|apartment|house|flat)\b/)) return "Rent";
  return "Misc";
}

export default suggestCategory;
