
// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';

import { Autoplay, Pagination } from 'swiper/modules';
import { Link } from 'react-router-dom';


function HeroSlider() {
    return (
        <>
            <div className="hero">
                <div className="container">
                    <Swiper
                        loop={true}
                        autoplay={{
                            delay: 2500,
                            disableOnInteraction: false,
                        }} pagination={true} modules={[Pagination, Autoplay]} className="mySwiper">
                        <SwiperSlide>
                            <div className="content">
                                <h4>Introducing the new</h4>
                                <h3>PHONE<br /> IPHONE 17 PRO MAX </h3>
                                <p>Available in 256GB / 512GB / 1TB</p>
                                <a href='#smartphones-section' className='btn'>Shop Now</a>
                            </div>
                            <img src="/src/img/banner_Hero1.png" alt="slider hero 1" />
                        </SwiperSlide>
                        <SwiperSlide>
                            <div className="content">
                                <h4>Flagship performance</h4>
                                <h3>PHONE <br /> SAMSUNG S26 ULTRA </h3>
                                <p>Available in 256GB / 512GB / 1TB</p>
                                <a href='#smartphones-section' className='btn'>Shop Now</a>
                            </div>
                            <img src="/src/img/banner_Hero2.png" alt="slider hero 2" />
                        </SwiperSlide>
                        <SwiperSlide>
                            <div className="content">
                                <h4>VIP Marketplace</h4>
                                <h3>PARTNER <br /> VENDORS HUB </h3>
                                <p>Explore exclusive offers from VIP partner sellers</p>
                                <Link to='/partner-vendors' className='btn'>Explore Partners</Link>
                            </div>
                            <img src="/src/img/banner_Hero3.png" alt="slider hero 3" />
                        </SwiperSlide>
                    </Swiper>
                </div>
            </div>
        </>
    )
}

export default HeroSlider