import Link from "next/link"
import Image from "next/image"

export default function Footer() {
  return (
    <footer className="border-t bg-card mt-auto" style={{ paddingBottom: '20px' }}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Image 
                src="/agenda-pymes-logo.png" 
                alt="AgendaPyme Logo" 
                width={24} 
                height={24}
                className="w-6 h-6"
              />
              <span className="font-bold text-xl">Agenda-T</span>
            </Link>
            <p className="text-sm text-muted-foreground">Organiza tus citas, olvida los olvidos.</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Producto</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>
                <Link href="#demo" className="hover:text-foreground transition-colors">
                  Demo
                </Link>
              </li>
              <li>
                <Link href="/precios" className="hover:text-foreground transition-colors">
                  Precios
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="hover:text-foreground transition-colors">
                  Contacto
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t pt-4 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-muted-foreground">
          <p>© 2025 Agenda-T.</p>
          <div className="flex gap-4">
            <Link href="https://github.com/Stivenz3" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              GitHub
            </Link>
            <Link href="https://www.instagram.com/stiven_zd/" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              Instagram
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}


