export type Story = { slug: string; title: string; intro: string; bg: string; parts: { title: string; text: string; top: string; bottom: string }[] };
export const stories: Story[] = [
  { slug: "one-stripe-tee", title: "One stripe tee, four days", intro: "We gave somebody a single tee and told them not to repeat an outfit.", bg: "#ffc928", parts: [
    { title: "Thursday, at a desk", text: "Black wide legs calm the stripes down. Nobody at work said a word, which was the point.", top: "stripe-tee", bottom: "wide-legs" },
    { title: "Friday, straight out", text: "Same tee, dotted skirt. Stripes and dots aren’t meant to go together, and they look great.", top: "stripe-tee", bottom: "dot-skirt" },
    { title: "Saturday, moving house", text: "Joggers. There are photos, and they’re fine.", top: "stripe-tee", bottom: "joggers" },
    { title: "Sunday, doing nothing", text: "White canvas trousers and a long lunch. The trousers did not survive the lunch.", top: "stripe-tee", bottom: "utility-pants" } ] },
  { slug: "loud-trousers", title: "In defence of loud trousers", intro: "Most people buy the bright top and the black bottoms. Try it the other way up.", bg: "#ff9cc6", parts: [
    { title: "Start with something plain", text: "A big white tee gives the flowers room. You only have to be brave from the waist down.", top: "big-tee-white", bottom: "wide-florals" },
    { title: "Pick out one colour", text: "There’s a green in these leaves that matches the cami almost exactly.", top: "knit-cami", bottom: "gold-palms" },
    { title: "Then stop being careful", text: "Daisies and palm leaves, both red. It works because they agree on the colour.", top: "daisy-blouse", bottom: "red-palms" } ] },
  { slug: "two-sizes", title: "Different sizes, same person", intro: "Clothes shops ask for your size as if you only had one.", bg: "#6fb6ff", parts: [
    { title: "Why we ask twice", text: "Lots of us are a different size above the waist and below it. Sets and suits never seem to know.", top: "boxy-tee", bottom: "cargos-rose" },
    { title: "How it works here", text: "Tell us your top size and your bottom size once. From then on you’ll only see pieces we have in both.", top: "big-tee-black", bottom: "button-skirt" },
    { title: "If one half doesn’t fit", text: "Send back that half and keep the other. You never have to return the whole pair.", top: "crop-tee", bottom: "skinny-jeans" } ] },
];
export const storyOf = (slug: string) => stories.find((s) => s.slug === slug);
