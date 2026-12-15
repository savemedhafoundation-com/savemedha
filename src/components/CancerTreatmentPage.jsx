import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  Play,
  X,
} from 'lucide-react';
import { MdPhoneInTalk } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

import { CHANNEL_ID, healthVideosFrom } from '../utils/healthVideos.js';
import FoundationLogo from '../assets/Photo/SavemedhaLogo.png';
import DoctorImg from '../assets/Photo/doc.png';
import RedRibbonImg from '../assets/Photo/redreben.png';

const RED_RIBBON_URL = RedRibbonImg;
const BACKGROUND_IMG_URL =
  "https://res.cloudinary.com/savemedha/image/upload/f_auto,q_auto,w_1200/v1770272543/backgroud_e6kehs.png";
const BG_IMG_OF_VIDEO_SECTION_URL =
  "https://res.cloudinary.com/savemedha/image/upload/f_auto,q_auto,w_1200/v1770272552/bgimgofvideosection_fhbtmu.png";

const MOBILE_VIDEOS_PAGE_SIZE = 2;
const CHANNEL_URL = `https://www.youtube.com/channel/${CHANNEL_ID}/videos`;

function VideoThumbnail({ id }) {
  const [attempt, setAttempt] = useState(0);
  const sources = [
    `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
    `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    FoundationLogo,
  ];
  const local = attempt === sources.length - 1;
  return (
    <img
      src={sources[attempt]}
      alt=""
      className={local ? "h-full w-full bg-white object-contain p-6" : "h-full w-full object-cover"}
      onError={local ? undefined : () => setAttempt(attempt + 1)}
    />
  );
}

export default function CancerTreatmentPage({ onNavigate }) {
  const navigate = useNavigate();
  const handleContactUsClick = useCallback(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }

    if (typeof onNavigate === "function") {
      onNavigate("locateus");
      return;
    }

    navigate("/contact-us");
  }, [navigate, onNavigate]);

  const [healthVideos, setHealthVideos] = useState([]);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [mobileVisibleVideosCount, setMobileVisibleVideosCount] = useState(
    MOBILE_VIDEOS_PAGE_SIZE
  );
  const [selectedVideo, setSelectedVideo] = useState(null);

  const handleLoadMoreVideosMobile = () => {
    setMobileVisibleVideosCount((count) => count + MOBILE_VIDEOS_PAGE_SIZE);
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadVideos() {
      try {
        const response = await fetch("/api/youtube", { signal: controller.signal });
        if (!response.ok) throw new Error("Video feed unavailable");
        const videos = healthVideosFrom(await response.json());
        if (!controller.signal.aborted) setHealthVideos(videos);
      } catch {
        if (!controller.signal.aborted) setHealthVideos([]);
      } finally {
        if (!controller.signal.aborted) setLoadingVideos(false);
      }
    }

    loadVideos();
    return () => controller.abort();
  }, []);

  const videoStatus = loadingVideos ? (
    <p role="status" className="py-6 text-center text-sm text-slate-600">
      Loading latest videos…
    </p>
  ) : healthVideos.length === 0 ? (
    <p role="status" className="py-6 text-center text-sm text-slate-600">
      Videos are temporarily unavailable.{" "}
      <a
        href={CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="font-bold text-green-800 underline"
      >
        Watch on YouTube
      </a>
    </p>
  ) : null;

  const closeVideoModal = useCallback(() => {
    setSelectedVideo(null);
  }, []);

  useEffect(() => {
    if (!selectedVideo) return undefined;
    if (typeof document === "undefined") return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedVideo]);

  useEffect(() => {
    if (!selectedVideo) return undefined;
    if (typeof window === "undefined") return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeVideoModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeVideoModal, selectedVideo]);

  return (
    <div className="min-h-screen bg-[#ffffff]">
      {/* Healthcare videos */}
		<section className="w-full sm:w-[calc(100%+3rem)] sm:-mx-6 md:w-[calc(100%+10rem)] md:-mx-20">
	        <div className="w-full">
	          <div className="relative rounded-3xl overflow-hidden bg-[#FBFFF9]">
	            {/* Mobile-only layout (matches screenshot) */}
	            <div className="sm:hidden">
	              <div className="relative px-6 pt-8 pb-6 text-center">
	                <h2 className="text-[20px] font-bold tracking-wide text-slate-900">
	                  <span className="block">BROWSE OUR LATEST</span>
	                  <span className="block">VIDEOS ON</span>
	                </h2>
	                <div className="home-heading-gap">
	                  <div className="text-[20px] font-bold text-[#74C425]">
	                    HEALTHCARE &amp; WELLNESS
	                  </div>
	                  <div
	                    className="home-heading-gap mx-auto h-1 w-44 rounded-full bg-[#74C425]"
	                    aria-hidden="true"
	                  />
	                </div>
	              </div>

	              <div className="relative overflow-hidden px-12 pb-8">
	                <div
	                  className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 "
	                  style={{
	                    backgroundImage: `url(${BG_IMG_OF_VIDEO_SECTION_URL})`,
	                  }}
	                  aria-hidden="true"
	                />

	                <div className="home-card-grid relative mx-auto flex w-full max-w-[420px] flex-col">
	                  {videoStatus}
	                  {healthVideos
	                    .slice(0, mobileVisibleVideosCount)
	                    .map((video) => (
	                      <button
	                        key={video.id}
	                        onClick={() => setSelectedVideo(video)}
	                        title={video.title}
	                        className="group w-full cursor-pointer rounded-2xl bg-white p-4 text-left shadow-[0_18px_40px_rgba(0,0,0,0.12)] ring-1 ring-black/5 transition-transform duration-200 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#74C425]"
	                      >
	                        <div className="relative overflow-hidden rounded-xl bg-slate-100">
	                          <div className="aspect-video w-full">
	                            <VideoThumbnail id={video.id} />
	                          </div>

	                          <div className="absolute inset-0 flex items-center justify-center bg-black/10">
	                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600">
	                              <Play
	                                className="ml-0.5 text-white"
	                                size={26}
	                                fill="white"
	                              />
	                            </div>
	                          </div>

	                          <div className="absolute bottom-0 left-0 right-0 flex items-center gap-2 bg-black/20 px-3 py-2">
	                            <div className="h-1 flex-1 rounded-full bg-white/40">
	                              <div className="h-1 w-2/3 rounded-full bg-[#74C425]" />
	                            </div>
	                            <div className="h-2 w-3 rounded-sm" aria-hidden="true" />
	                          </div>
	                        </div>

	                        <span
	                          className="mt-3 block w-full cursor-pointer rounded-md bg-[#74C425] px-3 py-2 text-center text-[13px] font-bold uppercase tracking-wide text-white transition-colors group-hover:bg-[#1118A6]"
	                          title={video.title}
	                        >
	                          <span className="block truncate">{video.title}</span>
	                        </span>
	                      </button>
	                    ))}

	                  {healthVideos.length > mobileVisibleVideosCount && (
	                    <button
	                      type="button"
	                      onClick={handleLoadMoreVideosMobile}
	                      className="mt-2 w-full rounded-xl bg-[#74C425] px-6 py-4 text-center text-lg font-semibold text-white shadow-md transition-transform duration-200 hover:bg-[#1118A6] active:scale-[0.99]"
	                    >
	                      Load More Videos
	                    </button>
	                  )}
	                </div>
	              </div>
	            </div>

	            {/* Desktop layout */}
	            <div className="hidden sm:block">
	              <section className="home-section relative overflow-hidden">
	                <div
	                  className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-14"
	                  style={{ backgroundImage: `url(${BG_IMG_OF_VIDEO_SECTION_URL})` }}
	                  aria-hidden="true"
	                />
	                <div className="absolute inset-0 bg-gradient-to-br from-white via-[#f8fbf8]/95 to-[#eef4f1]/85" aria-hidden="true" />

	                <div className="home-container relative max-w-[1472px] text-center">
	                  <h2 className="text-[24px] font-black leading-tight text-slate-950 sm:text-[28px]">
	                    Browse Our Latest Videos
	                  </h2>
	                  <p className="home-heading-gap text-[20px] font-black leading-tight text-slate-950 sm:text-[24px]">
	                    On <span className="text-[#14980f]">HealthCare &amp; Wellness</span>
	                  </p>

	                  {videoStatus}
	                  <div className="home-content-gap home-card-grid mx-auto grid max-w-[1216px] grid-cols-2 sm:grid-cols-4">
	                    {healthVideos.slice(0, 8).map((video) => (
	                      <button
	                        key={video.id}
	                        onClick={() => setSelectedVideo(video)}
	                        title={video.title}
	                        className="group overflow-hidden rounded-[6px] bg-white text-left shadow-[0_10px_24px_rgba(15,23,42,0.14)] ring-1 ring-slate-200 transition hover:-translate-y-1 hover:ring-[#14980f]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14980f]"
	                      >
	                        <div className="relative aspect-video bg-slate-100">
	                          <VideoThumbnail id={video.id} />
	                          <span className="absolute left-2 top-2 rounded-[3px] bg-[#14980f] px-2 py-1 text-[8px] font-black uppercase tracking-wide text-white">
	                            Video
	                          </span>
	                          <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-white text-[#14980f] shadow-sm">
	                            <Play size={13} fill="currentColor" />
	                          </span>
	                          {video.duration && (
	                            <span className="absolute bottom-2 right-2 rounded-[3px] bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-white">
	                              {video.duration}
	                            </span>
	                          )}
	                        </div>
	                        <div className="px-2 py-2">
	                          <p className="text-[9px] font-black leading-3 text-slate-900 line-clamp-2">
	                            {video.title}
	                          </p>
	                        </div>
	                      </button>
	                    ))}
	                  </div>

	                  {healthVideos.length > 0 && (
	                    <a
	                      href={CHANNEL_URL}
	                      target="_blank"
	                      rel="noopener noreferrer"
	                      className="home-content-gap inline-flex items-center gap-2 rounded-full bg-[#14980f] px-6 py-2.5 text-[13px] font-black text-white shadow-[0_14px_28px_rgba(20,152,15,0.26)] transition hover:bg-[#0f7d0b]"
	                    >
	                      Watch More
	                      <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#14980f]">
	                        <Play size={13} fill="currentColor" />
	                      </span>
	                    </a>
	                  )}
	                </div>
	              </section>
	    </div>
	  </div>
	            </div>
	            
 <div className="home-section-gap relative w-full overflow-x-hidden sm:overflow-x-visible">

	  {/* GREEN CURVED BACK SHAPE */}
	  <div
	    className="hidden"
	    style={{
	      borderRadius: "50% 50% 0% 100% / 46% 43% 57% 54%",
	    }}
	  />

	  {/* MAIN CARD */}
		  <section className="relative z-10 mx-auto w-[91.5%] overflow-hidden bg-[#078800] px-6 py-16 text-white sm:px-12 sm:py-20 lg:px-20 lg:py-24">
		    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_84%_20%,rgba(124,255,75,0.35),transparent_10%),radial-gradient(circle_at_58%_84%,rgba(0,91,0,0.55),transparent_14%),linear-gradient(150deg,rgba(255,255,255,0.09)_0_18%,transparent_18%_100%)]" aria-hidden="true" />
		    <div className="pointer-events-none absolute -left-20 top-5 h-48 w-80 rounded-full bg-[#005c00]/35 blur-2xl" aria-hidden="true" />
		    <div className="pointer-events-none absolute bottom-0 left-1/2 h-28 w-52 -translate-x-1/2 rounded-t-full bg-[#006d00]/60" aria-hidden="true" />

	    <div className="home-card-grid relative mx-auto grid w-full max-w-[1440px] items-center lg:grid-cols-[1fr_430px]">
		      <div className="mx-auto max-w-[560px] text-center lg:mx-0 lg:text-left">
		        <h3 className="text-[26px] font-black leading-tight sm:text-[32px]">
		          Subhankar Sarkar
		        </h3>
		        <p className="home-heading-gap text-[13px] font-black text-white/90">
		          CEO of Save Medha Foundation
		        </p>
		        <p className="home-content-gap text-[14px] font-semibold leading-6 text-white/92 sm:text-[15px]">
		          At Save Medha Foundation, every initiative we undertake carries one goal: to improve lives through awareness, care, and community action. We envision a future where every individual, regardless of their background, has the knowledge and opportunity to live a healthier life.
		        </p>
		        <p className="mt-7 text-[20px] font-black uppercase tracking-wide text-white sm:text-[24px] lg:text-[28px]">
		          "Our Goal" - Cancer Free World
		        </p>
		      </div>

		      <div className="relative mx-auto w-full max-w-[360px] lg:max-w-[390px]">
		        <div className="absolute -right-5 -top-7 h-16 w-16 rounded-full bg-gradient-to-br from-[#7cff4b] to-[#16820b] shadow-[0_18px_35px_rgba(0,0,0,0.22)]" />
		        <div className="absolute -bottom-5 left-1/2 h-14 w-14 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#7cff4b] to-[#16820b] shadow-[0_18px_35px_rgba(0,0,0,0.22)]" />
		        <div className="absolute -right-3 top-1/2 h-2 w-2 rounded-full bg-[#93ff65]" />
		        <div className="relative rounded-[18px] border-[7px] border-[#72c64a] bg-[#72c64a] p-1 shadow-[0_22px_50px_rgba(0,0,0,0.28)]">
		          <div className="overflow-hidden rounded-[11px] bg-slate-200">
		            <img
		              src={DoctorImg}
		              alt="Subhankar Sarkar"
		              className="h-[435px] w-full object-cover grayscale sm:h-[495px]"
		            />
		          </div>
		        </div>
		      </div>
		    </div>
		  </section>
		  <div className="hidden">
		    {/* Mobile layout */}
		    <div
		      className="relative sm:hidden bg-cover bg-bottom bg-no-repeat px-6 pt-8 pb-10 text-center"
		      style={{ backgroundImage: `url(${BACKGROUND_IMG_URL})` }}
		    >
		      <div
		        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-transparent via-white/60 to-white"
		        aria-hidden="true"
		      />
		
		      <img
		        src={RED_RIBBON_URL}
		        alt=""
		        aria-hidden="true"
		        className="pointer-events-none absolute right-6 top-15 z-20 w-20"
		      />
		
		      <div className="relative z-10">
		        <h3 className="text-[22px] font-bold text-black uppercase leading-tight">
		          "OUR GOAL" – CANCER <span className="block">FREE WORLD</span>
		        </h3>
		
		        <div className="mt-6 flex justify-center">
		          <div
		            className="h-[260px] w-[260px] bg-gradient-to-b from-[#74C425] to-[#385E12] p-6 shadow-[0_14px_24px_rgba(0,0,0,0.18)]"
		            style={{
		              borderRadius: "70% 70% 0% 100% / 65% 60% 50% 54%",
		            }}
		          >
		            <div className="h-full w-full rounded-full bg-white p-3">
		              <div className="h-full w-full rounded-full bg-[#e9f5dd] overflow-hidden">
		                <img
		                  src={DoctorImg}
		                  alt="Subhankar Sarkar"
		                  className="h-full w-full object-cover grayscale"
		                />
		              </div>
		            </div>
		          </div>
		        </div>
		
		        <p className="mt-6 text-[22px] text-black font-medium">
		          Subhankar Sarkar
		        </p>
		
		        <button
		          type="button"
		          onClick={handleContactUsClick}
		          className="mt-4 inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#74C425] px-8 py-3 text-[16px] font-semibold text-white shadow hover:bg-[#1118A6] transition"
		        >
		          <MdPhoneInTalk size={18} />
		          CONTACT US
		        </button>
		      </div>
		    </div>
	
	    {/* Desktop layout */}
	    <div className="relative hidden sm:flex flex-col sm:flex-row items-center justify-between bg-white overflow-hidden h-auto sm:h-[260px] px-4 sm:pl-14 sm:pr-0 py-6 sm:py-0 gap-6 sm:gap-0">
	      {/* LEFT CONTENT */}
	      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 sm:gap-8 w-full sm:w-auto">
	        {/* DOCTOR IMAGE */}
	        <div className="h-[140px] w-[140px] sm:h-[230px] sm:w-[230px] rounded-full bg-[#e9f5dd] flex items-center justify-center overflow-hidden">
	          <img
	            src={DoctorImg}
	            alt="Subhankar Sarkar"
	            className="h-[128px] w-[128px] sm:h-[210px] sm:w-[210px] rounded-full object-cover grayscale"
	          />
	        </div>
	
	        {/* TEXT + CTA */}
	        <div className="flex flex-col mb-0 sm:mb-8 ml-0 sm:ml-8 gap-3 sm:gap-4 text-center sm:text-left">
	          <h3 className="text-[18px] sm:text-[30px] font-bold text-black uppercase leading-tight whitespace-nowrap">
	            "OUR GOAL" – CANCER FREE WORLD
	          </h3>
	
	          <p className="text-[16px] sm:text-[22px] text-gray-700 font-medium">
	            Subhankar Sarkar
	          </p>
	
	          <button
	            type="button"
	            onClick={handleContactUsClick}
	            className="mt-2 inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#74C425] w-full sm:w-[188px] h-[45px] text-[15px] font-semibold text-white hover:bg-[#1118A6] transition mx-auto sm:mx-0"
	          >
	            <MdPhoneInTalk size={16} />
	            CONTACT US
	          </button>
	        </div>
	      </div>
	
	      {/* CENTER RIBBON */}
	      <img
	        src={RED_RIBBON_URL}
	        alt="Cancer Ribbon"
	        className="pointer-events-none hidden sm:block absolute left-1/2 top-1/2 -translate-x-1 -translate-y-1/2 w-[220px] z-20"
	      />
	
	      {/* RIGHT IMAGE — ONLY PLACE BACKGROUND IMAGE HERE */}
	      <div className="pointer-events-none relative h-[180px] w-full overflow-hidden rounded-2xl sm:absolute sm:inset-0 sm:h-full sm:w-full sm:rounded-none sm:z-0">
	        {/* Image */}
	        <img
	          src={BACKGROUND_IMG_URL}
	          alt="Hope"
	          className="h-full w-full object-cover object-right"
	        />
	
	        {/* White → Transparent Gradient */}
	        <div className="hidden sm:block absolute inset-0 bg-gradient-to-r from-white via-white/70 to-transparent" />
	      </div>
	    </div>
	  </div>
</div>


        </section>

      {selectedVideo && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-4 py-8"
          onClick={closeVideoModal}
        >
          <div
            className="relative w-full max-w-4xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeVideoModal}
              className="absolute top-4 right-4 text-white hover:text-green-300 transition-colors bg-black/60 rounded-full p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
            >
              <span className="sr-only">Close video</span>
              <X size={28} />
            </button>
            <div className="relative w-full overflow-hidden rounded-2xl bg-black aspect-video">
              <iframe
                src={`https://www.youtube.com/embed/${selectedVideo.id}?autoplay=1&rel=0&playsinline=1`}
                title={selectedVideo.title}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
