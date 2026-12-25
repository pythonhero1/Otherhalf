import { itemOf } from "@/data/clothes";
import { Bar, Empty, Go, Screen } from "@/components/ui";
export default function NotFound() { return <Screen><Bar title="Not found" back="/" /><Empty i={[itemOf("rib-bralet")!, itemOf("wide-legs")!]} title="These don’t go together" text="That address doesn’t match any page we have."><Go href="/" how="tab" className="big !w-auto">Start mixing</Go></Empty></Screen>; }
