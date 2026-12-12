import Product from './Product'
import './SlideProduct.css'
import { Swiper, SwiperSlide } from 'swiper/react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import 'swiper/css';
import 'swiper/css/navigation';
import { Navigation } from 'swiper/modules';

function SlideProduct({ data = [], title, subtitle, viewAllLink }) {
    if (!data || data.length === 0) {
        return null;
    }

    return (
        <div className='slide-products'>
            <div className="container">
                <div className="top_slide">
                    <div className="top_slide_text">
                        <h2>{title}</h2>
                        <p>{subtitle || 'Explore our handpicked collection of premium products, crafted to bring quality and style directly to your doorstep.'}</p>
                    </div>
                    {viewAllLink && (
                        <Link to={viewAllLink} className="view_all_section_link">
                            Explore All <FaArrowRight />
                        </Link>
                    )}
                </div>
                <Swiper
                    loop={data.length > 5}
                    slidesPerView={1.2}
                    spaceBetween={18}
                    navigation={true}
                    modules={[Navigation]}
                    breakpoints={{
                        520: { slidesPerView: 2, spaceBetween: 16 },
                        768: { slidesPerView: 3, spaceBetween: 18 },
                        1024: { slidesPerView: 4, spaceBetween: 20 },
                        1280: { slidesPerView: 5, spaceBetween: 20 },
                    }}
                    className="mySwiper"
                >
                    {data.map((item) => (
                        <SwiperSlide key={item.id}>
                            <Product item={item} />
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </div>
    )
}

export default SlideProduct
