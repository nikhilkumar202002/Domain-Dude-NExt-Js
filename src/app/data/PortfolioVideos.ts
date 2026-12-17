export type PortfolioVideo = {
  id: string;
  title: string;
  video: string;
  // The video's native resolution, so cards keep the video's exact ratio
  width: number;
  height: number;
};

// Shared by the home "Our Works" section and the Works page
export const portfolioVideos: PortfolioVideo[] = [
  {
    id: "video-petroplantico",
    title: "Petroplantico",
    video: "/videos/portfolio/petroplantico.mp4",
    width: 2016,
    height: 1512,
  },
  {
    id: "video-pepal",
    title: "Pepal",
    video: "/videos/portfolio/pepal.mp4",
    width: 2016,
    height: 1512,
  },
  {
    id: "video-adverto",
    title: "Adverto",
    video: "/videos/portfolio/adverto.mp4",
    width: 2016,
    height: 1512,
  },
  {
    id: "video-antsclan",
    title: "Antsclan",
    video: "/videos/portfolio/antsclan.mp4",
    width: 2016,
    height: 1512,
  },
];
