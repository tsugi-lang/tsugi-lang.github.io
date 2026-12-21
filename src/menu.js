// The list of languages closes as one looks away from it.
const languages = document.querySelector("details.languages");
languages?.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !languages.contains(e.relatedTarget)) {
    languages.open = false;
  }
});
addEventListener("click", (e) => {
  if (languages && !languages.contains(e.target)) languages.open = false;
});
