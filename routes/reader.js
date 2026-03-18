const express = require("express");
const router = express.Router();

// Route to render Reader - Home Page
router.get("/home", (req, res) => {
  // Fetch blog title and author name from settings table
  db.get("SELECT blogTitle, authorName FROM settings", (err, settings) => {
    if (err) {
      return res.status(500).send("Error fetching settings");
    }

    // Fetch published articles ordered by publication date
    db.all("SELECT id, title, published_at FROM articles WHERE is_draft = 0 ORDER BY published_at DESC",(err, articles) => {
        if (err) {
          return res.status(500).send("Error fetching articles");
        }

        // Render reader_home.ejs with blog title, author name, and articles list
        res.render("reader_home", {blogTitle: settings.blogTitle, authorName: settings.authorName, articles,});
      }
    );
  });
});

// Route to render Reader - Article Page
router.get("/article/:id", (req, res) => {
  const articleId = req.params.id;

  // If clicked
  if (req.query.clicked === 'true') {
    // Increment the reads count
    db.run("UPDATE articles SET reads = reads + 1 WHERE id = ?", [articleId], (err) => {
      if (err) {
        return res.status(500).send("Error incrementing reads count");
      }
      fetchArticleAndComments(req, res, articleId);
    });
  } else {
    fetchArticleAndComments(req, res, articleId);
  }
});

// Function to get the article and its comments
function fetchArticleAndComments(req, res, articleId) {
  // Fetch the article details
  db.get("SELECT * FROM articles WHERE id = ? AND is_draft = 0", [articleId], (err, article) => {
    if (err) {
      return res.status(500).send("Error fetching article");
    }

    if (!article) {
      return res.status(404).send("Article not found");
    }

    // Fetch the comments for the article
    db.all("SELECT * FROM comments WHERE article_id = ? AND is_approved = 1 ORDER BY created_at DESC", [articleId], (err, comments) => {
      if (err) {
        return res.status(500).send("Error fetching comments");
      }
      // Render reader_article.ejs with article and comments
      res.render("reader_article", { article, comments }); 
    });
  });
}

// Handle like button
router.post("/article/:id/like", (req, res) => {
  const articleId = req.params.id;

  // Increment the likes count
  db.run("UPDATE articles SET likes = likes + 1 WHERE id = ?",[articleId],(err) => {
      if (err) {
        return res.status(500).send("Error liking article");
      }
      res.redirect(`/reader/article/${articleId}`); // Redirect to reader article page
    }
  );
});

// Handle dislike button - extra functionality: add further reactions for articles
router.post("/article/:id/dislike", (req, res) => {
  const articleId = req.params.id;

  // Increment the dislikes count
  db.run("UPDATE articles SET dislikes = dislikes + 1 WHERE id = ?",[articleId],(err) => {
      if (err) {
        return res.status(500).send("Error disliking article");
      }
      res.redirect(`/reader/article/${articleId}`); // Redirect to reader article page
    }
  );
});

// Handle comment submission
router.post("/article/:id/comment", (req, res) => {
  const articleId = req.params.id;
  const commenterName = req.body.commenterName;
  const commentText = req.body.commentText;

  // Insert the new comment into the database
  db.run("INSERT INTO comments (article_id, name, comment, created_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)",[articleId, commenterName, commentText],(err) => {
      if (err) {
        return res.status(500).send("Error submitting comment");
      }
      res.redirect(`/reader/article/${articleId}`); // Redirect to reader article page
    }
  );
});

module.exports = router;
