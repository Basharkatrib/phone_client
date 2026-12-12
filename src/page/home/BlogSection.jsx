import './BlogSection.css';

const BlogSection = () => {
    const blogs = [
        {
            id: 1,
            title: "iPhone 17 Pro Max: What's New?",
            excerpt: "Explore the latest features, camera upgrades, and performance benchmarks of the new flagship device...",
            date: "July 15, 2026",
            image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=60"
        },
        {
            id: 2,
            title: "Top 5 Must-Have Mobile Accessories",
            excerpt: "From wireless chargers to premium earbuds, discover the best accessories to elevate your smartphone experience...",
            date: "July 10, 2026",
            // تعليق عربي: قمنا بتغيير هذا الرابط لرابط شغال ومستقر 100%
            image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&auto=format&fit=crop&q=60"
        },
        {
            id: 3,
            title: "How to Extend Your Phone's Battery Life",
            excerpt: "Simple tips and proven settings changes that will help your smartphone battery last longer throughout the day...",
            date: "July 05, 2026",
            image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=500&auto=format&fit=crop&q=60"
        }
    ];

    return (
        <section id="blog-section" className="blog-container">
            <div className="blog-content">
                <h2 className="blog-title">OUR BLOG</h2>
                <div className="blog-underline"></div>
                <p className="blog-subtitle">Stay updated with the latest tech trends, reviews, and mobile guides.</p>

                <div className="blog-grid">
                    {blogs.map((blog) => (
                        <div key={blog.id} className="blog-card">
                            <div className="blog-img-wrapper">
                                <img src={blog.image} alt={blog.title} />
                            </div>
                            <div className="blog-info">
                                <span className="blog-date">{blog.date}</span>
                                <h3>{blog.title}</h3>
                                <p>{blog.excerpt}</p>
                                <button className="read-more-btn">Read More</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default BlogSection;