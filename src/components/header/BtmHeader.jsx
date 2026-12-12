import { useEffect, useState, useContext } from "react"
import { IoMdMenu } from "react-icons/io";
import { MdOutlineArrowDropDown } from "react-icons/md";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../../utils/api";

const NavLinks = [
    { title: 'Home', link: '/' },
    { title: 'Accessories', link: '/#smartphones-section' },
    { title: 'Partner Vendors', link: '/partner-vendors', isRoute: true },
    { title: 'About', link: '/#about-section' },
    { title: 'Blog', link: '/#blog-section' },
    { title: 'Contact', link: '/#contact-section' },
]

function BtmHeader() {
    const { user } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [isCategoryOpen, setIsCategoryOpen] = useState(false)

    //   عند عمل Refresh
    useEffect(() => {
        const [navigation] = window.performance.getEntriesByType('navigation');
        if (navigation && navigation.type === 'reload') {
            if (window.location.hash) {
                navigate('/', { replace: true });
            }
        }
    }, [navigate]);

    // مراقبة التغير بالـ location للهبوط السلس للقسم (شغال من داخل الصفحة أو عند القدوم من السلة)
    useEffect(() => {
        if (location.pathname === '/' && location.hash) {
            const element = document.getElementById(location.hash.substring(1));
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth' });

                    // 👇 الحل : إجبار المتصفح على قراءة الـ hash الحالي ليتغير لون النافبار
                    navigate(`/${location.hash}`, { replace: true });
                }, 150);
            }
        }
    }, [location.pathname, location.hash, navigate]);

    useEffect(() => {
        setIsCategoryOpen(false)
    }, [location])

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/category/index');
                setCategories(res.data);
            } catch (error) {
                console.error("Error fetching categories:", error);
            }
        };
        fetchCategories();
    }, [])

    // 👇 الدالة السحرية التي تحل مشكلة العلوق بصفحة السلة
    const handleNavLinkClick = (e, item) => {
        if (item.isRoute) {
            return;
        }
        e.preventDefault(); // نمنع التصرف الافتراضي للـ Link تماماً لنتحكم به برمجياً

        if (item.link === '/') {
            if (location.pathname === '/') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                navigate('/');
            } else {
                navigate('/');
                setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
            }
        } else {
            // إذا كنا بصفحة أخرى (مثل السلة) ونريد الذهاب لأقسام الرئيسية
            if (location.pathname !== '/') {
                navigate(item.link); // نجبر الـ Router على الانتقال الفعلي لصفحة الهوم مع الهاش
            } else {
                // إذا كنا بالرئيسية أصلاً، نغير الهاش فقط ليعمل الـ useEffect المسؤول عن السكرول
                navigate(item.link);
            }
        }
    };

    return (
        <div className="btm_header">
            <div className="container">
                <nav className="nav">
                    <div className="category_nav">
                        <div className="category_btn" onClick={() => setIsCategoryOpen(!isCategoryOpen)}>
                            <IoMdMenu />
                            <p>Browse category</p>
                            <MdOutlineArrowDropDown />
                        </div>

                        <div className={`category_nav_list ${isCategoryOpen ? "active" : ""}`} >
                            {categories.map((category) => (
                                <Link key={category.id} to={`category/${category.name}`}>{category.name}</Link>
                            ))}
                            <Link to="/partner-vendors" className="partner_cat_link">Partner Vendors</Link>
                        </div>
                    </div>

                    <div className="nav_links">
                        {NavLinks.map((item) => {
                            const linkHash = item.link.includes('#') ? item.link.substring(item.link.indexOf('#')) : '';

                            // فحص الألوان النشطة بدون تحذيرات ESLint
                            const isActive = item.isRoute
                                ? location.pathname === item.link
                                : item.link === '/'
                                    ? (location.pathname === '/' && !location.hash)
                                    : (location.pathname === '/' && location.hash === linkHash);

                            return (
                                <li key={item.link} className={isActive ? "active" : ""}>
                                    {/* هنا نربط الدالة المعدلة بحدث الـ onClick */}
                                    <Link
                                        to={item.link}
                                        onClick={(e) => handleNavLinkClick(e, item)}
                                    >
                                        {item.title}
                                    </Link>
                                </li>
                            );
                        })}
                    </div>
                </nav>
            </div>
        </div>
    )
}

export default BtmHeader;