import express from "express";
const router = express.Router();

// GET gallery data
router.get("/", (req, res) => {a
  res.json({
    heroSlides: [
      "/uploads/images/gallery1.jpg",
      "/uploads/images/gallery2.jpg"
    ],

    beforeAfter: {
      before: "/uploads/images/gallery1.jpg",
      after: "/uploads/images/gallery6.jpg"
    },

    featured: [
      {
        title: "Green Mission 2025",
        tag: "Reforestation",
        image: "gallery1.jpg"
      }
    ],

    stories: [
      {
        title: "Aarav's First Book",
        text: "From street to school",
        image: "gallery2.jpg"
      }
    ],

    timeline: [
      {
        title: "Tree Plantation",
        date: "Mar 2025",
        loc: "Jaipur",
        image: "gallery1.jpg"
      }
    ],

    stats: [
      {
        value: "1,00,000+",
        label: "Trees Planted",
        image: "gallery1.jpg"
      }
    ]
  });
});

export default router;