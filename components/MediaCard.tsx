import Link from 'next/link';
import Image from 'next/image';

interface MediaCardProps {
  id: number;
  title: string;
  city: string;
  location: string;
  media_type: string;
  base_price: number;
  price_on_call: boolean;
  pricing_type: string;
  status: string;
  images: { image_url: string }[];
}

export default function MediaCard({ id, title, city, location, media_type, base_price, price_on_call, pricing_type, images }: MediaCardProps) {
  const rawUrl = images?.[0]?.image_url;
  const imgUrl = rawUrl
    ? rawUrl.startsWith('http')
      ? rawUrl
      : `${process.env.NEXT_PUBLIC_API_URL}/storage/${rawUrl}`
    : 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=250&fit=crop';

  const priceLabel = price_on_call
    ? <span className="text-teal-600 font-semibold">📞 Call for Price</span>
    : <span>₹{base_price.toLocaleString('en-IN')}<span className="text-gray-400 text-xs font-normal">/{pricing_type}</span></span>;

  return (
    <Link href={`/media/${id}`} id={`media-card-${id}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col">

      {/* Image */}
      <div className="relative h-44 bg-gray-100 overflow-hidden">
        <img src={imgUrl} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-xs font-semibold text-teal-700 px-2.5 py-1 rounded-full shadow-sm">
          {media_type}
        </span>
        <span className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* Info */}
      <div className="flex-1 p-4">
        <p className="text-xs text-gray-400 mb-0.5 flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          {city} · {location}
        </p>
        <h3 className="font-semibold text-gray-900 text-sm leading-tight mt-1 line-clamp-2">{title}</h3>
        <p className="text-teal-600 font-bold mt-2 text-base">{priceLabel}</p>
      </div>

      <div className="px-4 pb-4">
        <span className="block text-center text-xs font-semibold text-teal-600 border border-teal-200 rounded-full py-1.5 group-hover:bg-teal-600 group-hover:text-white transition-colors">
          View Details →
        </span>
      </div>
    </Link>
  );
}
