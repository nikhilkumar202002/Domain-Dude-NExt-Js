import type { Metadata } from "next";
import OurStoryBanner from "../components/page components/our-story/OurStoryBanner";
import StoryTimeline from "../components/page components/our-story/StoryTimeline";

export const metadata: Metadata = {
  title: "Our Story | Domain Dude",
  description:
    "From a small dream in 2014 to a growing digital solutions company: the journey of Domain Dude, from CrustnCore to the IT and Digital Solutions wing of PADAMONLINE UM PRIVATE LIMITED.",
};

const page = () => {
  return (
    <>
      <OurStoryBanner />
      <StoryTimeline />
    </>
  );
};

export default page;
