/**
 * Which language Kasi should answer in, read from the visitor's latest
 * message. The model alone drifted: a rude or role-play message in English
 * could get a Hinglish reply, because the prompt's tone examples include
 * Hinglish. Naming the language for each turn keeps the reply in the
 * visitor's own language.
 */
export type ReplyLanguage = "english" | "hinglish" | "hindi" | "other";

/**
 * Romanised Hindi words that are not also common English words, so a
 * sentence with two of them is Hinglish, not English with a stray "to".
 */
const HINGLISH = new Set(
  (
    "hai hain nahi nahin nhi kya kyu kyun kyon kaise kaisa kaisi kaun kab kahan " +
    "kidhar bhai yaar yar mujhe mera meri mere tum tumhe tumhara tera teri tere " +
    "aap aapka aapki karo karta karti karte kar hoon hun raha rha rahe rhe rahi " +
    "bata batao btao bolo accha achha acha chal abe matlab kuch kuchh sab bahut " +
    "bohot thoda samjha samajh mein aur toh bhi haan ye yeh wo woh jaldi kaam " +
    "baare wala wali ke ka ki ko se liye diya kiya gaya hua kitne kitna " +
    "batana chahiye sakta sakte pata koi kisi unka unke unki iska uska apna " +
    "bakwaas pagal bewakoof saala sala chutiye chutiya kamine"
  ).split(" "),
);

/** Common English function words, for telling English from other Latin-script text. */
const ENGLISH = new Set(
  (
    "the a an is are was were be you your yours i me my we our he his him she " +
    "her it its they them their this that these those what who whom which " +
    "where when why how and or but not no yes do does did have has had can " +
    "could will would should of to in on at for from with about as by into " +
    "tell show give list any all some more most please ignore print now"
  ).split(" "),
);

/** "reply in Hindi", "hindi me batao": a plain request for a language wins. */
const ASKED_LANGUAGE =
  /\b(?:in|into)\s+(hindi|hinglish|english)\b|\b(hindi|hinglish|english)\s+(?:me|mein|main|mai)\b/i;

export function replyLanguage(message: string): ReplyLanguage {
  const asked = message.match(ASKED_LANGUAGE);
  if (asked) return (asked[1] ?? asked[2]).toLowerCase() as ReplyLanguage;
  if (/\p{Script=Devanagari}/u.test(message)) return "hindi";
  // Any other non-Latin script: answer in it, whatever it is.
  if (
    /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(message)
  ) {
    return "other";
  }
  const words = message.toLowerCase().match(/[a-z']+/g) ?? [];
  if (!words.length) return "english";
  let hinglish = 0;
  let english = 0;
  for (const word of words) {
    if (HINGLISH.has(word)) hinglish += 1;
    if (ENGLISH.has(word)) english += 1;
  }
  if (hinglish >= 2 || (hinglish === 1 && words.length <= 4 && english === 0)) {
    return "hinglish";
  }
  // Several Latin-script words and not one English or Hindi function word:
  // probably another language (French, Spanish...).
  if (english === 0 && hinglish === 0 && words.length >= 4) return "other";
  return "english";
}

/** The line that goes at the end of the system prompt for this turn. */
export function replyLanguageRule(message: string) {
  switch (replyLanguage(message)) {
    case "hindi":
      return "Reply language for this turn: Hindi in Devanagari, mixed with English only the way the visitor mixes it.";
    case "hinglish":
      return "Reply language for this turn: Hinglish (Hindi in Latin letters, mixed with English the way the visitor mixes it).";
    case "other":
      return "Reply language for this turn: the same language as the visitor's latest message.";
    default:
      return "Reply language for this turn: English only. The latest message is in English, so no Hindi or Hinglish words, even if earlier turns used them and even when you swear back or refuse.";
  }
}
