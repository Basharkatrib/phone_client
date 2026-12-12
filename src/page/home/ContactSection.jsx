import { useState } from 'react';
import './ContactSection.css';
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

const ContactSection = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Form Submitted:', formData);
        // هنا يمكنك ربط الـ API الخاص بإرسال الرسائل لاحقاً
        alert('Thank you for contacting us! We will get back to you soon.');
        setFormData({ name: '', email: '', subject: '', message: '' });
    };

    return (
        // تعليق عربي: الـ id هون هو اللي هيلقطه النافبار فوق
        <section id="contact-section" className="contact-container">
            <div className="contact-content">
                <h2 className="contact-title">CONTACT US</h2>
                <div className="contact-underline"></div>
                <p className="contact-subtitle">Have any questions? We'd love to hear from you.</p>

                <div className="contact-grid">
                    {/* صندوق معلومات التواصل */}
                    <div className="contact-info-box">
                        <h3>Get In Touch</h3>
                        <p className="info-desc">Feel free to contact us via phone or email. Our team is always here to help you.</p>

                        <div className="info-item">
                            <div className="info-icon"><FaPhoneAlt /></div>
                            <div>
                                <h4>Call Us</h4>
                                <p>+123 456 7890</p>
                            </div>
                        </div>

                        <div className="info-item">
                            <div className="info-icon"><FaEnvelope /></div>
                            <div>
                                <h4>Email Us</h4>
                                <p>support@mobilestore.com</p>
                            </div>
                        </div>

                        <div className="info-item">
                            <div className="info-icon"><FaMapMarkerAlt /></div>
                            <div>
                                <h4>Our Location</h4>
                                <p>123 Tech Street, Downtown</p>
                            </div>
                        </div>
                    </div>

                    {/* فورمة إرسال الرسائل */}
                    <div className="contact-form-box">
                        <form onSubmit={handleSubmit}>
                            <div className="form-group-row">
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Your Name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Your Email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <input
                                type="text"
                                name="subject"
                                placeholder="Subject"
                                value={formData.subject}
                                onChange={handleChange}
                                required
                            />
                            <textarea
                                name="message"
                                rows="5"
                                placeholder="Your Message"
                                value={formData.message}
                                onChange={handleChange}
                                required
                            ></textarea>
                            <button type="submit" className="contact-submit-btn">Send Message</button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;