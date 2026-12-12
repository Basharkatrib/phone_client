import './AboutSection.css';

const AboutSection = () => {
    return (
        // تعليق عربي: الـ id هون هو الأساس عشان نربطه مع القائمة العلوية فوق
        <section id="about-section" className="about-container">
            <div className="about-content">
                <h2 className="about-title">ABOUT</h2>
                <div className="about-underline"></div>

                <p className="about-description">
                    Welcome to <strong>B2P Phone Store</strong>, your ultimate destination for the latest mobile devices, premium tablets, and high-quality accessories. We are committed to providing top-notch technology products that combine cutting-edge innovation with exceptional reliability.
                </p>

                <div className="about-features">
                    <div className="feature-card">
                        <div className="feature-icon">📱</div>
                        <h3>Premium Devices</h3>
                        <p>We offer the latest smartphones and tablets from world-class brands with full warranty.</p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">🎧</div>
                        <h3>Quality Accessories</h3>
                        <p>Explore a wide variety of authentic accessories designed to enhance your digital experience.</p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">⚡</div>
                        <h3>Fast Shopping</h3>
                        <p>Enjoy a smooth, secure checkout process and reliable customer support every step of the way.</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutSection;