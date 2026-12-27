// The two Persian-only parts come first, so their styles stay before the home page's own, as they were.
import PlayStage from "../PlayStage";
import SignupPrompt from "../SignupPrompt";
import LocalePreference from "../LocalePreference";
import HomePage from "../HomePage";

export default function Home() {
  return <HomePage lang="fa" opening={<><LocalePreference lang="fa" path="/"/><SignupPrompt/></>} stage={<PlayStage/>} />;
}
