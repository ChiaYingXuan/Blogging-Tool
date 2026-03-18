
-- This makes sure that foreign_key constraints are observed and that errors will be thrown for violations
PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;

-- Create your tables with SQL commands here (watch out for slight syntactical differences with SQLite vs MySQL)

-- Tables for Author-Home Page
CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT,
    author_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    published_at DATETIME,
    last_modified_at DATETIME,
    reads INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    dislikes INTEGER DEFAULT 0,
    is_draft BOOLEAN DEFAULT 1, -- 1: article is a draft, 0: article is published
    rating INTEGER DEFAULT 0,
    rating_count INTEGER DEFAULT 0,
    FOREIGN KEY (author_id) REFERENCES authors(id)
);

-- Table for Author-Settings Page
CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY,
    blogTitle TEXT NOT NULL,
    authorName TEXT NOT NULL
);

-- Table for Reader-Article Page
CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER,
    name TEXT,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_approved INTEGER DEFAULT 0, -- 0 for not approved, 1 for approved
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- Insert default data
-- Insert initial authors
INSERT INTO authors (name) VALUES ('Chia Ying Xuan');

-- Insert initial articles if the tables are empty
INSERT INTO articles (title, content, author_id, created_at, published_at, last_modified_at, reads, likes, is_draft)
SELECT 'First Article', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam rhoncus sollicitudin magna, non tincidunt ipsum scelerisque sed.', 1, '2024-07-01 10:50:00', '2024-07-02 12:13:00', '2024-07-14 11:46:00', 0, 0, 0
WHERE NOT EXISTS (SELECT 1 FROM articles); 

-- Insert initial settings
INSERT INTO settings (blogTitle, authorName) VALUES ('Daily Chronicles', 'Chia Ying Xuan');

-- Insert initial comments
INSERT INTO comments (article_id, name, comment, created_at)
VALUES
    (1, 'John Doe', 'Proin semper turpis in mi semper imperdiet.', '2024-07-03 08:01:00'),
    (1, 'Jane Smith', 'Nulla egestas varius augue sed finibus.', '2024-07-03 09:50:00');

COMMIT;

