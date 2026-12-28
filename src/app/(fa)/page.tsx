// The sample-site stage and the sign-up window come first, so their styles stay before the home page's own.
import PlayStage from "../PlayStage";
import SignupPrompt from "../SignupPrompt";
import HomePage from "../HomePage";
import { LANG } from "@/i18n/edition";

export default function Home() {
  return <HomePage lang={LANG} opening={<SignupPrompt/>} stage={<PlayStage/>} />;
}
