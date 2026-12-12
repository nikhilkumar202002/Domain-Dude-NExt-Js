export interface StoryService {
  title: string;
  text: string;
}

export interface StoryChapter {
  id: string;
  marker: string;
  icon: string;
  tag: string;
  title: string;
  soft?: string;
  paragraphs: string[];
  highlight?: string;
  shift?: {
    from: string;
    to: string;
    caption: string;
    count?: { from: number; to: number };
    logo?: boolean;
  };
  services?: StoryService[];
  quote?: string;
  vision?: string[];
}

export const storyIntro = {
  eyebrow: "Our Story",
  title: "A journey built on dreams, resilience and innovation.",
  subtitle: "From a small dream in 2014 to a growing digital solutions company.",
  statement:
    "Every successful business begins with a dream. For Domain Dude, that dream began in 2014, when four friends came together with a shared vision of building something of their own.",
};

export const storyChapters: StoryChapter[] = [
  {
    id: "dream",
    icon: "M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
    marker: "2014",
    tag: "Where it began",
    title: "Four friends.",
    soft: "One shared dream.",
    paragraphs: [
      "Originally established as CrustnCore, the initiative was born out of a passion for technology, creativity and the limitless possibilities of the internet.",
      "What started as a small venture allowed us to explore opportunities, work with clients and gain valuable experience in the evolving digital world.",
    ],
  },
  {
    id: "detour",
    icon: "M6 20a2 2 0 1 0 0-4a2 2 0 1 0 0 4z M18 8a2 2 0 1 0 0-4a2 2 0 1 0 0 4z M6 16v-5a4 4 0 0 1 4-4h6 M18 8v5a4 4 0 0 1-4 4H8",
    marker: "The road",
    tag: "Challenges & learning",
    title: "Not always a smooth path.",
    soft: "We chose to grow.",
    paragraphs: [
      "Like many early-stage businesses, we faced challenges, changing circumstances and periods where our original vision needed to take a different direction.",
      "Instead of giving up, we chose to learn, grow and explore new professional opportunities.",
    ],
    highlight: "Those experiences became the foundation of what we are today.",
  },
  {
    id: "rebrand",
    icon: "M20 11a8 8 0 0 0-14.9-3.5 M4 4v4h4 M4 13a8 8 0 0 0 14.9 3.5 M20 20v-4h-4",
    marker: "2022",
    tag: "A new chapter",
    title: "The dream, reimagined.",
    soft: "More than a new name.",
    paragraphs: [
      "After years of gaining industry experience, strengthening our technical expertise and understanding the evolving needs of businesses, we decided to bring our original entrepreneurial dream back to life.",
      "This was more than just a change of name. It represented a renewed vision, a stronger business approach and a commitment to delivering meaningful digital solutions.",
    ],
    shift: { from: "CrustnCore", to: "Domain Dude", caption: "Reimagined and rebranded in 2022", logo: true },
  },
  {
    id: "growth",
    icon: "M9 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6z M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5 M17 11a2.5 2.5 0 1 0 0-5 M16 14.2c2.6.3 4.5 2 4.5 4.8",
    marker: "Growth",
    tag: "From freelance to team",
    title: "A growing digital team.",
    soft: "Under one roof.",
    paragraphs: [
      "What initially continued as a freelancing initiative gradually evolved into a growing digital services team, building professional relationships, expanding its service portfolio and developing a strong network of clients and business partners.",
      "Today, Domain Dude operates as the IT and Digital Solutions wing of PADAMONLINE UM PRIVATE LIMITED, bringing together technology, creativity, strategy and business consulting under one roof.",
    ],
  },
  {
    id: "services",
    icon: "M3.5 5H20.5V16H3.5Z M8 20h8 M12 16v4 M10 8.5l-2 2 2 2 M14 8.5l2 2-2 2",
    marker: "What we do",
    tag: "Empowering businesses through technology",
    title: "The right digital foundation.",
    soft: "For every business.",
    paragraphs: [
      "We work with startups, entrepreneurs, established businesses and agencies to transform their ideas into practical digital solutions.",
    ],
    services: [
      { title: "Website Development", text: "Custom websites with WordPress, Shopify, React, Next.js, Laravel and other modern technologies." },
      { title: "E-commerce Development", text: "Shopify, WooCommerce and custom stores designed to support online business growth." },
      { title: "Mobile App Development", text: "Digital experiences that connect businesses with their customers." },
      { title: "Digital Marketing", text: "Strategic campaigns across Google, Meta and other platforms." },
      { title: "SEO", text: "Improving online visibility, search rankings and organic growth." },
      { title: "UI/UX & Branding", text: "Meaningful brand identities and user-friendly digital experiences." },
      { title: "Business & IT Consulting", text: "Identifying the right technologies, platforms and digital strategies." },
      { title: "Technical Support", text: "Ongoing technical assistance, website maintenance and customised IT services." },
    ],
    highlight:
      "Our approach goes beyond delivering a website or running a campaign. We aim to understand each business and recommend solutions that create long-term value.",
  },
  {
    id: "women",
    icon: "M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3A4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z",
    marker: "Her story",
    tag: "Women empowerment & entrepreneurship",
    title: "Motherhood is not a full stop.",
    soft: "It's a new chapter.",
    paragraphs: [
      "As a woman entrepreneur and mother, building a business while managing family responsibilities has been a journey filled with learning, determination and perseverance.",
      "There was a time when I had to balance childcare, household responsibilities, client communication, recruitment and business operations, often working around the little pockets of time available at home.",
      "Starting with just two team members, I gradually built a team, managed client relationships, recruited talented individuals and expanded our professional network. Even today, women continue to play an important role in the core operations of our business.",
      "We are always open to supporting women, especially mothers and those who have taken career breaks, who wish to restart their professional journeys. A career break should not define someone's potential.",
    ],
    shift: {
      from: "2",
      to: "10",
      caption: "From two team members to a team of around ten professionals",
      count: { from: 2, to: 10 },
    },
    quote: "Talent deserves an opportunity, and dedication deserves a platform.",
  },
  {
    id: "vision",
    icon: "M2.5 12s3.5-6.5 9.5-6.5s9.5 6.5 9.5 6.5s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z",
    marker: "Vision",
    tag: "Growing together",
    title: "Growth is never a straight line.",
    soft: "Every step made us stronger.",
    paragraphs: [
      "Every challenge has helped us become stronger. Every client has taught us something new. Every project has given us an opportunity to improve.",
      "We are not just building websites or providing digital marketing services. We are building relationships, supporting businesses and creating opportunities for people who share our passion for growth.",
    ],
    vision: [
      "To empower businesses through reliable and innovative IT solutions.",
      "To make digital transformation accessible to businesses of all sizes.",
      "To build long-term partnerships based on trust and performance.",
      "To create meaningful career opportunities, especially for women.",
      "To continuously learn, innovate and evolve with technology.",
    ],
  },
  {
    id: "today",
    icon: "M12 3l2.6 5.6l6.1.7l-4.5 4.2l1.2 6L12 16.6l-5.4 2.9l1.2-6l-4.5-4.2l6.1-.7z",
    marker: "Today",
    tag: "More than a digital solutions company",
    title: "Persistence. Reinvention.",
    soft: "Purpose.",
    paragraphs: [
      "From four friends with a dream in 2014 to a growing digital solutions team today, our story is one of persistence, reinvention and purpose.",
      "We believe the best businesses are not built overnight. They are built through experience, relationships, continuous learning and the courage to start again.",
    ],
    highlight:
      "Domain Dude is not just the name of our company. It represents a journey, a belief and a dream that continues to grow.",
  },
];
