import { redirect } from 'next/navigation'

export default function HomePage() {
  // Redirect to demo order
  redirect('/orders/853933')
}
