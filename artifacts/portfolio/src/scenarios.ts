export const scenarios = [
  {
    slug: "light",
    title: "The disappearing scratch",
    topic: "Surface inspection",
    headline: ["The demo worked.", "Then the light", "changed."],
    opening:
      "A scratch that was easy to spot disappears under glare. I’m Kim Theara. I build computer vision systems and test what happens when conditions change.",
    intro:
      "A scratch can disappear in a reflection. Try moving the light, then add a second one. See how many scratches you find in the same 80 test images.",
    steps: [
      [
        "Recreate the miss",
        "I’d ask for the part that slipped through and a photo from the moment it happened. Then I’d photograph that same part again as I move the light. If the mark vanishes, I know where to start.",
      ],
      [
        "Change one thing",
        "I’d keep the camera and detection rule fixed and add a second light at a right angle. That gives me a second look at the same surface without changing the model.",
      ],
      [
        "Count the extra work",
        "Two views take time. I’d count how many misses the second shot prevents, how many good parts it flags, and whether the line can wait for another exposure.",
      ],
    ],
    question: "Can I fix the photo first?",
    thought:
      "I’d rather find out that a light needs moving on day one than after a week of labelling more images. I built a small test where I know which surfaces have a mark, so I can count the misses.",
    method: [
      "I generated 40 clean and 40 scratched patches, each 40 × 40 pixels. They share a pattern of machining marks, plus random surface texture and sensor noise. A scratch runs in one of three directions.",
      "The light changes scratch contrast using the squared cosine of the angle difference. It’s a simplified way to make marks fade. The metal part above illustrates that idea. The detector reads the small patches below.",
      "I slide a 12-pixel line over each patch in three directions and compare it with its neighbours above and below. I keep the strongest dark line. With two lights I take the higher of the two scores.",
    ],
    try: "Set the light to 75° and leave the cutoff at 22. Add a second exposure and check the missed count. Then lower the cutoff. Even a clean surface can produce a strong line.",
    limit:
      "The line filter knows the three directions I drew. Real scratches curve, and glare can wash out a whole region. I’d collect paired photos from different batches, hold back a full batch for testing, and time the extra exposure before recommending another light.",
    source: [
      "Robust AD · CVPR Workshops 2025",
      "https://openaccess.thecvf.com/content/CVPR2025W/VAND/papers/Pemula_Robust_AD_A_Real_World_Benchmark_Dataset_For_Robustness_in_CVPRW_2025_paper.pdf",
    ],
  },
  {
    slug: "tracking",
    title: "Five boxes, counted twice",
    topic: "Object tracking",
    headline: ["Five parcels.", "Why did AI", "count ten?"],
    opening:
      "A box slips out of view for half a second. When it comes back, the camera counts it again. I’m Kim Theara. I build computer vision systems that follow moving objects.",
    intro:
      "Five boxes travel along a belt. For a moment, a cover hides each one from the camera. Can you get the count back down to five?",
    steps: [
      [
        "Watch a single parcel",
        "I’d mark one box and follow it frame by frame. Does the detector miss it altogether, or does the tracker give it a new ID when it reappears? Those need different fixes.",
      ],
      [
        "Predict where it will be",
        "I’d use the last few positions to estimate speed. When the box comes back, I’d check whether it’s close enough to the predicted position to keep its ID.",
      ],
      [
        "Test the awkward cases",
        "I’d slow the belt, shorten the gap between parcels and stop a box under the camera. A total of five could still hide a missed parcel and a double count. I’d check each ID too.",
      ],
    ],
    question: "When is a box new?",
    thought:
      "A single image can tell me there’s a parcel. For a count, I need to know whether I’ve already seen it. I made the blind spot adjustable so I can see exactly when a tracker forgets.",
    method: [
      "Five parcels travel at 1.5 belt units per frame. The belt is 100 units long. I remove observations inside the blind spot and add a small wobble to each visible position.",
      "For each observation I predict every available track’s position from its last speed. I keep the closest unused track within three units. Each update blends 28% of the observed speed with the previous estimate.",
      "A track expires after the allowed number of missing frames. The counter records each new ID once. Only the evaluator sees the true parcel labels and checks for ID changes.",
    ],
    try: "Start with a 15-unit gap and zero memory. Play the clip, then keep tracks for 12 missing frames. Finally widen the gap to 30. The fix stops working when the parcel stays out of sight for too long.",
    limit:
      "These are simulated positions on a single lane. There’s no image detector here. A real test needs labelled clips of parcels touching, changing speed and overtaking. I’d compare this simple matcher with a tracker that also uses detection confidence.",
    source: [
      "ByteTrack · Multi-object tracking",
      "https://github.com/FoundationVision/ByteTrack",
    ],
  },
  {
    slug: "accuracy",
    title: "The 99% trap",
    topic: "Machine learning",
    headline: ["99% accurate.", "Every defect", "missed."],
    opening:
      "If only 10 parts in 1,000 are faulty, a system can wave them all through and still score 99%. I’m Kim Theara. I build and test AI for visual inspection.",
    intro:
      "Ten of these 1,000 parts are faulty. Approve them all and you’ll be right 99% of the time. Can you catch all ten without checking every part by hand?",
    steps: [
      [
        "Ask what a miss costs",
        "I’d sit down with the person who checks the parts. How long does a review take? What happens when a bad part gets through? I need both answers before I can say what a good result looks like.",
      ],
      [
        "Set a review rule",
        "I’d train a simple model and test a range of cutoffs on a separate batch. A lower cutoff catches more borderline cases. It also sends more work to the people reviewing them.",
      ],
      [
        "Check a fresh batch",
        "I’d lock the cutoff and measure misses and reviews on parts the model hasn’t seen. Then I’d show the team the mistakes, especially the ones that looked like easy decisions.",
      ],
    ],
    question: "Which mistakes matter most?",
    thought:
      "If I mark all 1,000 parts as good, I get 990 right. That’s a terrible inspection system. I wanted a test where the person doing the work can decide what a missed defect is worth.",
    method: [
      "I simulate two measurements per part, edge strength and surface variation. Both have unit Gaussian noise. Defects shift their means by 2.5 and 1.9. The two groups overlap.",
      "I fit logistic regression on 300 clean and 300 faulty samples with 240 gradient steps. The training mix is balanced, so I use the output as a ranking score. It isn’t a calibrated failure probability.",
      "Two new batches each contain 990 good parts and 10 defects. I try integer cutoffs from 0 to 100 on the validation batch. The lowest cost wins. I then apply that rule to the test batch below.",
    ],
    try: "Start at 100. Nothing is flagged. Try the suggested cutoff, then increase the cost of a miss. Watch how many reviews you’re asking for on the test batch. The cheapest rule on the first batch can cost more on the next.",
    limit:
      "With just ten faulty parts, missing one changes the catch rate by ten percentage points. I’d choose a rule, try it on fresh batches and make sure the team can keep up with the extra checks.",
    source: [
      "Scikit-learn · Tuning the decision threshold",
      "https://scikit-learn.org/stable/modules/classification_threshold.html",
    ],
  },
];
