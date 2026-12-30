type StateStamp = {
  code: string;
  name: string;
  city: string;
  landmark: string;
  colour: string;
  rotation: string;
  instagramUrl: string;
  whatsappUrl: string | null;
};

export const stateStamps: StateStamp[] = [
  {
    code: "VIC",
    name: "Victoria",
    city: "Melbourne",
    landmark: "Flinders Street Station",
    colour: "#b44748",
    rotation: "-2.4deg",
    instagramUrl: "https://www.instagram.com/masca_victoria",
    whatsappUrl: "https://chat.whatsapp.com/LiCRPBwwjErC2p0Bln5I5R",
  },
  {
    code: "QLD",
    name: "Queensland",
    city: "Brisbane",
    landmark: "Brisbane City Hall",
    colour: "#aa7540",
    rotation: "1.8deg",
    instagramUrl: "https://www.instagram.com/masca_qld",
    whatsappUrl: "https://chat.whatsapp.com/KKZRG1FKQr1GetSIbuKIu8",
  },
  {
    code: "NSW",
    name: "New South Wales",
    city: "Sydney",
    landmark: "Sydney Opera House",
    colour: "#507a98",
    rotation: "-1.4deg",
    instagramUrl: "https://www.instagram.com/masca_nsw",
    whatsappUrl: "https://chat.whatsapp.com/HqM28hI9dRRHJzIYNxKPr4",
  },
  {
    code: "WA",
    name: "Western Australia",
    city: "Perth",
    landmark: "The Bell Tower",
    colour: "#507d72",
    rotation: "2.1deg",
    instagramUrl: "https://www.instagram.com/masca_westernaustralia",
    whatsappUrl: "https://chat.whatsapp.com/JAAPvfgovmN63xTaQR85Sh",
  },
  {
    code: "SA",
    name: "South Australia",
    city: "Adelaide",
    landmark: "Adelaide Town Hall",
    colour: "#9b654f",
    rotation: "-1.7deg",
    instagramUrl: "https://www.instagram.com/masca_sa",
    whatsappUrl: null,
  },
  {
    code: "ACT",
    name: "Australian Capital Territory",
    city: "Canberra",
    landmark: "Australian Parliament House",
    colour: "#596b9a",
    rotation: "1.2deg",
    instagramUrl: "https://www.instagram.com/masca_act",
    whatsappUrl: "https://chat.whatsapp.com/DpUFRnCq8SVFT40PzUH326",
  },
];
