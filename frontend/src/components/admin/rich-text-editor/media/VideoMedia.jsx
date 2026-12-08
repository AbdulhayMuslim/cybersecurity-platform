import AppButton from "@/components/shared/AppButton";
import { Play } from 'lucide-react'
import { useState } from 'react'

import { getYouTubeThumbnail } from '../youtube.js'

function VideoMedia({ post, media, fill = false }) {
  const [isStarted, setIsStarted] = useState(false)
  const video = media.video
  const preview = video.poster || getYouTubeThumbnail(video.youtubeId) || post.image
  return <div className={`w-full min-w-0 max-w-full overflow-hidden rounded-[1.45rem] bg-[#171717] shadow-[0_4px_14px_rgb(15_23_42_/.08)] dark:shadow-[0_4px_14px_rgb(0_0_0_/.18)] ${fill ? 'h-full' : ''}`}>
    {isStarted ? video.youtubeId ? <iframe className={`${fill ? 'h-full' : 'aspect-video'} w-full`} src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&modestbranding=1&rel=0&playsinline=1`} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /> : <video className={`${fill ? 'h-full' : 'aspect-video'} w-full bg-black object-contain`} src={video.src} poster={video.poster || undefined} title={video.title} controls autoPlay playsInline /> : <AppButton type="button" onClick={() => setIsStarted(true)} className={`group relative block w-full cursor-pointer overflow-hidden text-white ${fill ? 'h-full' : 'aspect-video'}`} aria-label={video.playLabel || 'پخش ویدیو'}>
      {preview ? <img src={preview} alt="" className="absolute inset-0 size-full object-cover opacity-70 transition-opacity group-hover:opacity-80" /> : video.src ? <video className="absolute inset-0 size-full object-cover opacity-70 transition-opacity group-hover:opacity-80" src={video.src} muted preload="metadata" /> : null}
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/20"><span className="flex size-14 items-center justify-center rounded-full bg-admin-brand text-white shadow-lg transition-colors group-hover:bg-orange-500"><Play size={24} fill="currentColor" aria-hidden="true" /></span><span className="px-4 text-center font-bold">{video.title}</span></span>
    </AppButton>}
  </div>
}

export default VideoMedia
