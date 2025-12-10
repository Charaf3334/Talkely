import Link from 'next/link'

const NotFound = () => {
  return (
    <div className="flex items-center justify-center min-h-screen pt-16 md:pt-0">
      <div className="text-center text-[#f1f7ed] flex flex-col items-center gap-6">
        <h1 className="text-6xl font-bold">404</h1>
        <p className="text-xl md:text-2xl max-w-md">Oops! The page you are looking for was deleted or it does not exist.</p>
        <Link href={'/'} className="px-6 py-2 rounded-2xl text-lg font-medium bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 transition-colors duration-300">
          Return Home
        </Link>
      </div>
    </div>
  )
}

export default NotFound