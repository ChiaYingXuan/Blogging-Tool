const express = require("express");
const router = express.Router();

// Handle requests to the author home page
router.get("/home", (req, res) => {
  const authorId = 1; // Assuming a single author for simplicity

  // Fetch all articles 
  db.all("SELECT * FROM articles WHERE author_id = ?", [authorId], (err, articles) => {
      if (err) {
        return res.status(500).send("Error retrieving articles");
      }

      const publishedArticles = articles.filter((article) => !article.is_draft); // Filter out the published articles
      const draftArticles = articles.filter((article) => article.is_draft); // Filter out the draft articles

      // Get title and name from settings table
      db.get("SELECT blogTitle, authorName FROM settings", (err, row) => {
        if (err) {
          return res.status(500).send("Error fetching settings");
        }
        // Render author_home.ejs with currentSettings object and filtered articles
        res.render("author_home", {currentSettings: row, publishedArticles, draftArticles,});
      });
    }
  );
});

// Create a new draft article and go to author edit article page
router.post("/create-draft", (req, res) => {
  const authorId = 1; // Assuming author is me

  // Insert title and author id into articles table
  db.run("INSERT INTO articles (title, author_id) VALUES (?, ?)",["Give your article a name!", authorId],
    function (err) {
      if (err) {
        return res.status(500).send("Error creating draft");
      }
      res.redirect(`/author/edit/${this.lastID}`); // Redirect to author edit article page
    }
  );
});

// Delete an article
router.post("/delete/:id", (req, res) => {
  const articleId = req.params.id;
  // Delete article data in the database
  db.run("DELETE FROM articles WHERE id = ?", [articleId], (err) => {
    if (err) {
      return res.status(500).send("Error deleting article");
    }
    res.redirect("/author/home"); // Redirect to author home page
  });
});

// Publish a draft article
router.post("/publish/:id", (req, res) => {
  const articleId = req.params.id;
  // Update article data in the database
  db.run("UPDATE articles SET is_draft = 0, published_at = CURRENT_TIMESTAMP WHERE id = ?", [articleId], (err) => {
      if (err) {
        return res.status(500).send("Error publishing article");
      }
      res.redirect("/author/home"); // Redirect to author home page
    }
  );
});

// Go to author edit article page to edit an article
router.get("/edit/:id", (req, res) => {
  const articleId = req.params.id;
  // Fetch all articles
  db.get("SELECT * FROM articles WHERE id = ?", [articleId], (err, article) => {
    if (err) {
      return res.status(500).send("Error retrieving article");
    }
    res.render("author_edit", { article }); // Render author_edit.ejs with article
  });
});

// To update article
router.post("/edit/:id", (req, res) => {
  const articleId = req.params.id;
  const { title, content } = req.body;
  // Update article data in the database
  db.run("UPDATE articles SET title = ?, content = ?, last_modified_at = CURRENT_TIMESTAMP WHERE id = ?",[title, content, articleId],(err) => {
      if (err) {
        return res.status(500).send("Error updating article");
      }
      res.redirect("/author/home"); // Redirect to author home page
    }
  );
});

// Go to author settings page
router.get("/settings", (req, res) => {
  // Fetch current settings from the database
  db.get("SELECT blogTitle, authorName FROM settings", (err, row) => {
    if (err) {
      return res.status(500).send("Error fetching settings");
    }

    // Render author_settings.ejs with currentSettings object
    res.render("author_settings", { currentSettings: row }); 
  });
});

// Update settings page
router.post("/update-settings", (req, res) => {
  const { blogTitle, authorName } = req.body;

  // Server-side validation
  if (!blogTitle || !authorName) {
    return res.status(400).send("All fields are required.");
  }

  // Update settings data in the database
  db.run("UPDATE settings SET blogTitle = ?, authorName = ?",
    [ blogTitle || currentSettings.blogTitle,
      authorName || currentSettings.authorName,],
    function (err) {
      if (err) {
        return res.status(500).send("Error updating settings");
      }
      res.redirect("/author/home"); // Redirect to Author Home Page after update
    }
  );
});

// Go to the Author - Comments Moderation Page
router.get("/moderate-comments", (req, res) => {
  // Fetch all comments that need moderation
  db.all("SELECT * FROM comments WHERE is_approved = 0 ORDER BY created_at DESC", (err, comments) => {
      if (err) {
          return res.status(500).send("Error fetching comments");
      }
      res.render("author_moderate", { comments }); // Render author_moderate.ejs with comments
  });
});

// Handle comment approval
router.post("/approve-comments/:id", (req, res) => {
  const commentId = req.params.id;
  db.run("UPDATE comments SET is_approved = 1 WHERE id = ?", [commentId], (err) => {
      if (err) {
          return res.status(500).send("Error approving comment");
      }
      res.redirect("/author/moderate-comments"); // Redirect to author comments management page after approving
  });
});

// Handle comment deletion
router.post("/delete-comments/:id", (req, res) => {
  const commentId = req.params.id;
  db.run("DELETE FROM comments WHERE id = ?", [commentId], (err) => {
      if (err) {
          return res.status(500).send("Error deleting comment");
      }
      res.redirect("/author/moderate-comments"); // Redirect to author comments management page after deleting
  });
});

module.exports = router;
