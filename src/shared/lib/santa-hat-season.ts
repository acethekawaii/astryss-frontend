/** The Santa hat worn by the wordmark on /release and by the homepage astronaut. */
export const SANTA_HAT_SRC = "/assets/santa-hat.svg";

/**
 * Whether `now` falls on Dec 1 through Jan 6, inclusive, by the Asia/Manila calendar date.
 *
 * Keep it self-contained, with no references outside its own body: its source is inlined into the
 * page by {@link santaHatSeasonScript}.
 */
export function isSantaHatSeason(now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const month = Number(parts.filter((part) => part.type === "month")[0].value);
  const day = Number(parts.filter((part) => part.type === "day")[0].value);

  return month === 12 || (month === 1 && day <= 6);
}

/**
 * In season, adds a style to `<head>` that sets `--santa-hat-display` to `block`, which the hats read
 * (see wordmark-santa-hat.css and hero-astronaut.css). It runs in `<head>`, before the body is parsed, so the hat is shown or
 * left out from the first frame and never flashes in or out.
 *
 * It reads the visitor's clock: the homepage is prerendered, so a date checked on the server would be
 * the build's. It adds a `<style>` rather than an attribute on `<html>`: React leaves unknown nodes in
 * `<head>` alone, but drops `<html>` attributes it didn't render if it ever has to re-create the root.
 */
export const santaHatSeasonScript = `try{if((${isSantaHatSeason.toString()})(new Date())){var s=document.createElement("style");s.textContent=":root{--santa-hat-display:block}";document.head.appendChild(s)}}catch(e){}`;
