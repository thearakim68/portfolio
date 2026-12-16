export const studies = [
  {
    slug: "parts",
    title: "Counting washers",
    type: "Object counting",
    question: "Can I count the washers without counting the rails?",
    intro:
      "Seven orange washers sit on a dark belt. Two shiny rails run along the edges. Can a simple rule keep the rails out of the count?",
    constraint:
      "Counting pixels would give larger washers more weight. Counting contours would give each washer two edges, one outside and one around the hole. I needed a count of separate objects.",
    approach: [
      "I cropped the search area to the middle of the belt, leaving out the rails that caught orange reflections.",
      "I kept pixels whose red channel exceeded blue by the selected threshold and was more than 1.25 times the green channel.",
      "I joined pixels that shared a side. Each connected patch larger than 350 pixels got one box, even when it had a hole.",
    ],
    finding:
      "With the belt edges masked and the threshold at 72, I get seven boxes for seven visible washers. Push it to 240 and the orange surfaces disappear from the mask.",
    limit:
      "A match on one frame says nothing about throughput. Two washers touching can merge, and a stationary part would be counted again in the next frame.",
    next: "I’d record a sequence with a known count, track each region across a fixed line and log every double count and missed crossing.",
    label: "Red minus blue",
    measure: "Detected regions",
    tests: [32, 72, 160, 240],
    initial: 72,
    max: 240,
    min: 0,
    alt: "Seven orange washers on a dark conveyor",
    tip: "Move the slider up to 240. Can you still see all seven washers?",
  },
  {
    slug: "focus",
    title: "Checking focus",
    type: "Image quality",
    question: "Is this frame sharp enough to inspect?",
    intro:
      "If the camera is out of focus, the tiny pins on a chip blur together. Can we tell when to take another photo?",
    constraint:
      "A board can look bright and still hide a blurred solder joint. A useful capture check needs to respond to lost detail even when the overall brightness barely changes.",
    approach: [
      "I started with one board image and applied increasing amounts of Gaussian blur to keep the subject and framing fixed.",
      "I converted RGB values to a brightness estimate, giving green twice the weight of red or blue.",
      "I measured how much each pixel differed from its four neighbours and averaged the absolute Laplacian across the interior.",
    ],
    finding:
      "Compare the pins at 1 and 8 pixels of blur. In my test, the score dropped from 9.07 to 0.65 as the edges spread out. That gives me a way to rank repeated shots of this board.",
    limit:
      "A textured board scores differently from a blank one. Sensor noise can also raise the score on a bad frame. There’s no universal pass mark.",
    next: "I’d capture a focus sweep on the real fixture, ask an inspector which images they can use, then check how often the cutoff rejects a usable shot.",
    label: "Blur radius (px)",
    measure: "Focus score",
    tests: [0, 1, 4, 8],
    initial: 1,
    max: 8,
    min: 0,
    alt: "A black chip and fine pins on a circuit board",
    tip: "Watch the chip pins as you increase the blur. The score measures local detail.",
  },
  {
    slug: "surface",
    title: "Tracing scratches",
    type: "Surface inspection",
    question: "Which marks on brushed metal deserve a closer look?",
    intro:
      "It’s easy to mistake the grain in this metal for a scratch. Move the slider to pick out the long mark without highlighting every little line.",
    constraint:
      "The left side is warmly lit and the right side is cool. A single global brightness cutoff would treat the two sides differently.",
    approach: [
      "I converted the image to a brightness map and kept the original colour image for the overlay.",
      "For each pixel I sampled two pixels to its left and right. Both samples had to be brighter than the centre by the chosen amount.",
      "I marked those candidates in turquoise so I could check the result against the unmarked surface.",
    ],
    finding:
      "At a contrast of 22, I flagged 774 pixels in my test. At 80, only 19 remained. Compare the continuity of the diagonal line before deciding which setting is useful.",
    limit:
      "The reading is a count of pixels, not a count of defects. A horizontal scratch is particularly hard for this horizontal comparison to pick up.",
    next: "I’d repeat the test under side lighting, sample several directions and score connected lines against marks traced by an inspector.",
    label: "Minimum contrast",
    measure: "Highlighted pixels",
    tests: [10, 22, 45, 80],
    initial: 22,
    max: 80,
    min: 0,
    alt: "Diagonal scratches on brushed aluminium",
    tip: "Switch between the original and overlay to check where the line breaks.",
  },
  {
    slug: "colour",
    title: "Finding colours",
    type: "Colour matching",
    question: "How much detail can a few colours preserve?",
    intro:
      "How many colours do you need to recognise this camera? Start with two and add more until you can see the orange cable.",
    constraint:
      "I had no labelled regions. I needed a way to compare different palette sizes without claiming that a group of similar colours represents one material.",
    approach: [
      "I sampled every seventeenth pixel and initialised evenly spaced grey centres for a repeatable starting point.",
      "For ten rounds I assigned each sample to the nearest centre in RGB space, then moved the centre to the group average.",
      "I recoloured the full image and measured the average Euclidean distance from each original pixel to its assigned centre.",
    ],
    finding:
      "Start with two centres and look for the cable. With ten centres, the average RGB error in my test fell from 49.4 to 19.7. Extra centres can represent highlights on the housing before they pick out a small object.",
    limit:
      "A smaller error means a closer colour match. It cannot tell me whether the algorithm separated metal from plastic or found a cable.",
    next: "I’d annotate a few regions by hand, compare RGB with a perceptual colour space and repeat under different lighting.",
    label: "Number of colours",
    measure: "Mean RGB error",
    tests: [2, 4, 5, 10],
    initial: 5,
    max: 10,
    min: 2,
    alt: "A blue industrial camera with an orange cable",
    tip: "Compare two and ten colours. Check the error and the shape of the cable.",
  },
];
