import { ArrowUpRight, Star } from 'lucide-react'
import Link from 'next/link'
import { CLINIC } from '@/lib/clinic'
import { ProDoctorovWidget } from './ProDoctorov'
import { ConsentFrame } from './Consent'
import { AskButton } from './BlogClient'
import { LEGAL_ORG } from '@/lib/legal'
import { VIDEO_REVIEWS, VideoGrid } from './Videos'

// Сам сайт показывает только оценки со ссылками на площадки (ч. 3 ст. 24 38-ФЗ);
// отзывы ПроДокторов подгружаются виджетом площадки по кнопке
export function Reviews() {
  return (
    <section className="bg-lime-soft">
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:py-24">
      <div className="relative">
        <h2 className="text-[2.1rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-graphite sm:text-5xl">
          Оценки центра
        </h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-graphite/65">
          Оценки центра на независимых площадках. Мы отвечаем почти на каждый отзыв.
        </p>

        <div className="mt-8 space-y-3">
          <a
            href={CLINIC.rating2gis.url}
            target="_blank"
            rel="noreferrer"
            className="spot lift flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-sm"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#19AA1E] text-sm font-extrabold text-white" aria-hidden>2Г</span>
              <span>
              <span className="block font-semibold text-graphite">2ГИС</span>
              <span className="text-[15px] text-graphite/60">{CLINIC.rating2gis.count} оценок</span>
              </span>
            </span>
            <span className="flex items-center gap-2 text-3xl font-extrabold tracking-[-0.03em] text-graphite">
              <Star size={22} className="fill-lime stroke-graphite" />
              {CLINIC.rating2gis.value}
            </span>
          </a>
          <a
            href={CLINIC.ratingYandex.url}
            target="_blank"
            rel="noreferrer"
            className="spot lift flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-sm"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FC3F1D] text-lg font-extrabold text-white" aria-hidden>Я</span>
              <span>
              <span className="block font-semibold text-graphite">Яндекс Карты</span>
              <span className="text-[15px] text-graphite/60">все отзывы на карте</span>
              </span>
            </span>
            <span className="flex items-center gap-2 text-3xl font-extrabold tracking-[-0.03em] text-graphite">
              <Star size={22} className="fill-lime stroke-graphite" />
              {CLINIC.ratingYandex.value}
            </span>
          </a>
        </div>
      </div>

      <div className="flex flex-col justify-center gap-4 rounded-[28px] bg-white p-7 shadow-lift">
        <p className="text-xl font-bold text-deep">Отзывы на ПроДокторов</p>
        <p className="text-[15px] leading-relaxed text-graphite/70">Мы не публикуем отзывы и благодарности пациентов на своём сайте — так требует закон о рекламе медицинских услуг. Отзывы собирает и проверяет независимая площадка ПроДокторов: клиника не может их удалить или изменить. Виджет загружается с сервера prodoctorov.ru и использует его cookie.</p>
        <ProDoctorovWidget />
        <p className="text-[13px] text-graphite/50">Рейтинги: 2ГИС и Яндекс Карты, данные на декабрь 2026 года.</p>
        <Link href="/otzyvy/" className="self-start text-[15px] font-semibold text-teal underline underline-offset-4">Все отзывы и площадки →</Link>
      </div>
    </div>
    </section>
  )
}

const PD_NEW = 'https://prodoctorov.ru/new/rate/lpu/90155/'

// Страница «Отзывы»: оценки и виджеты независимых площадок — виджеты грузятся только по нажатию
export function ReviewsHub() {
  const rating = 'spot lift flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-sm'
  const leave = 'flex h-12 items-center justify-center rounded-full bg-white px-5 text-[15px] font-semibold text-graphite ring-1 ring-graphite/10 transition hover:ring-teal'
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-3 md:grid-cols-3">
          <a href={CLINIC.rating2gis.url} target="_blank" rel="noreferrer" className={rating}>
            <span className="flex items-center gap-3">
              <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#19AA1E] text-sm font-extrabold text-white">2Г</span>
              <span><span className="block font-semibold text-graphite">2ГИС</span><span className="text-[15px] text-graphite/60">{CLINIC.rating2gis.count} оценок</span></span>
            </span>
            <span className="flex items-center gap-2 text-3xl font-extrabold tracking-[-0.03em] text-graphite"><Star size={22} className="fill-lime stroke-graphite" />{CLINIC.rating2gis.value}</span>
          </a>
          <a href={CLINIC.ratingYandex.url} target="_blank" rel="noreferrer" className={rating}>
            <span className="flex items-center gap-3">
              <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FC3F1D] text-lg font-extrabold text-white">Я</span>
              <span><span className="block font-semibold text-graphite">Яндекс Карты</span><span className="text-[15px] text-graphite/60">отзывы на карте</span></span>
            </span>
            <span className="flex items-center gap-2 text-3xl font-extrabold tracking-[-0.03em] text-graphite"><Star size={22} className="fill-lime stroke-graphite" />{CLINIC.ratingYandex.value}</span>
          </a>
          <a href="https://prodoctorov.ru/mahachkala/lpu/90155-orto-rekaveri/#otzivi" target="_blank" rel="noreferrer" className={rating}>
            <span className="flex items-center gap-3">
              <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1A5DD0] text-sm font-extrabold text-white">ПД</span>
              <span><span className="block font-semibold text-graphite">ПроДокторов</span><span className="text-[15px] text-graphite/60">39 отзывов</span></span>
            </span>
            <ArrowUpRight size={22} className="text-graphite/40" />
          </a>
        </div>
        <p className="mt-3 text-[13px] text-graphite/50">Данные площадок на 1 ноября 2026 года.</p>

        <h2 className="mt-14 text-[2rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-graphite sm:text-[2.6rem]">Видеоотзывы пациентов</h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-graphite/65">Пациенты рассказывают о лечении своими словами. Видео начинает загружаться, только когда вы нажмёте «воспроизвести».</p>
        <VideoGrid kind="review" items={VIDEO_REVIEWS} label="Видеоотзыв" />

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-[28px] bg-white p-6 shadow-lift sm:p-7">
            <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-deep">ПроДокторов</h2>
            <p className="text-[15px] leading-relaxed text-graphite/70">Площадка проверяет, что автор действительно был на приёме. Виджет загружается с сервера prodoctorov.ru и использует его cookie.</p>
            <ProDoctorovWidget />
          </div>
          <div className="flex flex-col gap-4 rounded-[28px] bg-white p-6 shadow-lift sm:p-7">
            <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-deep">Яндекс Карты</h2>
            <p className="text-[15px] leading-relaxed text-graphite/70">Отзывы и оценки с карточки центра на Яндекс Картах.</p>
            <ConsentFrame src={CLINIC.reviewsWidget} title="Отзывы о центре на Яндекс Картах" label="Виджет отзывов Яндекс Карт" action="Показать отзывы Яндекса" className="min-h-[200px] w-full rounded-2xl bg-ward [&:is(iframe)]:h-[620px]" />
          </div>
          <div className="flex flex-col gap-4 rounded-[28px] bg-white p-6 shadow-lift sm:flex-row sm:items-center sm:justify-between sm:p-7 lg:col-span-2">
            <div>
              <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-deep">2ГИС</h2>
              <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-graphite/70">Оценка центра — {CLINIC.rating2gis.value} по {CLINIC.rating2gis.count} оценкам пациентов. Отзывы можно прочитать на карточке центра в 2ГИС.</p>
            </div>
            <a href={CLINIC.rating2gis.url} target="_blank" rel="noreferrer" className="flex h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-deep px-6 text-[15px] font-semibold text-white transition hover:bg-graphite sm:self-auto">
              Читать отзывы в 2ГИС <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </section>

      <section className="bg-lime-soft">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <h2 className="text-[2rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-graphite sm:text-[2.6rem]">Были у нас? Расскажите о визите</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-graphite/65">Отзыв помогает другим пациентам выбрать врача, а нам — понять, что улучшить. Выберите удобную площадку.</p>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
              <a href={CLINIC.rating2gis.url} target="_blank" rel="noreferrer" className={leave}>в 2ГИС</a>
              <a href={CLINIC.ratingYandex.url} target="_blank" rel="noreferrer" className={leave}>на Яндексе</a>
              <a href={PD_NEW} target="_blank" rel="noreferrer" className={leave}>на ПроДокторов</a>
            </div>
          </div>
          <div className="flex flex-col justify-center gap-4 rounded-[28px] bg-white p-7 shadow-lift">
            <p className="text-xl font-bold text-deep">Что-то пошло не так?</p>
            <p className="text-[15px] leading-relaxed text-graphite/70">Напишите администратору — передадим руководителю центра и ответим. Официальное обращение можно отправить письмом на <a href={`mailto:${LEGAL_ORG.email}`} className="text-teal underline underline-offset-2">{LEGAL_ORG.email}</a>.</p>
            <AskButton text="Здравствуйте, хочу оставить замечание о визите" label="Написать администратору" className="self-start bg-deep text-white" />
          </div>
        </div>
      </section>

      <p className="mx-auto max-w-6xl px-4 py-8 text-[13px] leading-relaxed text-graphite/50 sm:px-6">
        Видеоотзывы — личное мнение пациентов, результат лечения у каждого свой. Имеются противопоказания, необходима консультация специалиста. Отзывы в блоках площадок показывают виджеты 2ГИС, Яндекса и ПроДокторов: они загружаются с их серверов по вашему нажатию, клиника не может изменить или удалить отзыв.
      </p>
    </>
  )
}
