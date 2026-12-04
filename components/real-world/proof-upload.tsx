'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { getMissionMedia, MAX_PROOF_MEDIA_BYTES } from '@/lib/mission-proof'

export function ProofUpload({ disabled, onFileChange }: { disabled?: boolean; onFileChange?: (file: File | null) => void }) {
  const { t } = useInterfaceLanguage()
  const [proof, setProof] = useState<{ name: string; url: string; video: boolean } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const urlRef = useRef<string | null>(null)
  const allowVideo = Boolean(onFileChange)

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    [],
  )

  function release() {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = null
  }

  function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (allowVideo && (!file.size || file.size > MAX_PROOF_MEDIA_BYTES || !/^(image|video)\//.test(file.type))) {
      setError('Choose a photo or video up to 15 MB.')
      return
    }
    setError(null)
    release()
    const url = URL.createObjectURL(file)
    urlRef.current = url
    setProof({ name: file.name, url, video: file.type.startsWith('video/') })
    onFileChange?.(file)
  }

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">{t('Add proof')}</h2>
        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
          {t('Optional')}
        </span>
      </div>

      {proof ? (
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-muted/60 p-2.5 duration-300 animate-in fade-in">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, not optimizable */}
          {proof.video ? (
            <video src={proof.url} muted playsInline preload="metadata" aria-label={t('Selected proof video')} className="size-14 shrink-0 rounded-xl object-cover" />
          ) : (
            <img src={proof.url} alt={t('Preview of your selected proof photo')} className="size-14 shrink-0 rounded-xl object-cover" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{proof.name}</p>
            <p className="text-xs text-muted-foreground">{t('Attached on this device only')}</p>
          </div>
          <button
            type="button"
            aria-label={t('Remove attachment')}
            disabled={disabled}
            onClick={() => {
              release()
              setProof(null)
              setError(null)
              onFileChange?.(null)
            }}
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-card hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-input p-3.5 transition-colors hover:bg-muted/50 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/40">
          <input
            type="file"
            accept={allowVideo ? 'image/*,video/*' : 'image/*'}
            className="sr-only"
            disabled={disabled}
            onChange={onChange}
          />
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-real-soft text-real">
            <ImagePlus className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold">{allowVideo ? t('Attach a photo or video') : t('Upload a photo')}</span>
            <span className="block text-xs text-muted-foreground">{allowVideo ? t('Up to 15 MB · saved on this device') : t('A receipt or your drink works well')}</span>
          </span>
        </label>
      )}
      {error && <p role="alert" className="mt-2 text-xs text-foreground">{t(error)}</p>}
    </section>
  )
}

export function SavedMissionMedia({ mediaId }: { mediaId: number }) {
  const { t } = useInterfaceLanguage()
  const [media, setMedia] = useState<{ url: string; name: string; video: boolean } | null>(null)

  useEffect(() => {
    let active = true
    let url: string | undefined
    void getMissionMedia(mediaId).then((file) => {
      if (!active || !file) return
      url = URL.createObjectURL(file)
      setMedia({ url, name: file.name, video: file.type.startsWith('video/') })
    }).catch(() => {})
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [mediaId])

  if (!media) return null
  return (
    <section aria-label={t('Saved mission attachment')} className="w-full rounded-3xl border border-border/70 bg-card p-4 text-left">
      <h2 className="break-all text-sm font-semibold">{media.name}</h2>
      {media.video ? (
        <video src={media.url} controls playsInline preload="metadata" aria-label={t('Saved proof video')} className="mt-2 max-h-52 w-full rounded-xl bg-muted" />
      ) : (
        <img src={media.url} alt={t('Saved mission proof')} className="mt-2 max-h-52 w-full rounded-xl object-contain" />
      )}
    </section>
  )
}
