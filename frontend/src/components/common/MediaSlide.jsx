import { useEffect, useState } from 'react';
import { SwiperSlide } from 'swiper/react';
import mediaApi from '../../api/modules/media.api';
import AutoSwiper from './AutoSwiper';
import {toast} from 'react-toastify';
import MediaItem from './MediaItem';

const MediaSlide = ({ mediaType, mediaCategory, medias: propMedias }) => {
    const [medias, setMedias] = useState([]);

    useEffect(() => {
        if (propMedias) {
            setMedias(propMedias);
            return;
        }
        const getMedias = async () => {
            const { response, err } = await mediaApi.getList({
                mediaType,
                mediaCategory,
                page: 1
            });
            if(response) setMedias(response.results);
            if(err) toast.error(err.message);
        }
        getMedias();
    }, [mediaType, mediaCategory, propMedias]);
    
    return(
        <AutoSwiper>
            {medias.map((media, index) => (
                <SwiperSlide key={index}>
                    <MediaItem media={media} mediaType={media.mediaType || mediaType} />
                </SwiperSlide>
            ))}
        </AutoSwiper>
    )
}

export default MediaSlide;