import Link from "next/link"
import { MapPin, Phone, Mail } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-brand-900 text-white">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img
                src="/logo-diamov.png"
                alt="DIAMOV"
                className="h-12 w-auto opacity-95 [filter:brightness(0)_invert(1)]"
              />
            </div>
            <p className="text-brand-300 text-sm leading-relaxed">
              La marketplace #1 pour acheter et échanger des iPhones au Sénégal. Vendeurs vérifiés, transactions sécurisées.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-brand-400">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/boutique" className="text-brand-300 hover:text-white transition-colors">
                  Catalogue
                </Link>
              </li>
              <li>
                <Link href="/echanger" className="text-brand-300 hover:text-white transition-colors">
                  Échanger mon iPhone
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-brand-300 hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/seller/apply" className="text-brand-300 hover:text-white transition-colors">
                  Devenir vendeur
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-brand-400">Support</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/a-propos" className="text-brand-300 hover:text-white transition-colors">
                  À propos
                </Link>
              </li>
              <li>
                <Link href="/cgu" className="text-brand-300 hover:text-white transition-colors">
                  CGU
                </Link>
              </li>
              <li>
                <Link href="/confidentialite" className="text-brand-300 hover:text-white transition-colors">
                  Confidentialité
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="text-brand-300 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-brand-400">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-brand-800 rounded-lg flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-brand-400" />
                </div>
                <span className="text-brand-300">Dakar, Sénégal</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-brand-800 rounded-lg flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-brand-400" />
                </div>
                <a href="mailto:contact@diamov.com" className="text-brand-300 hover:text-white transition-colors">contact@diamov.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-brand-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-brand-400">&copy; {new Date().getFullYear()} DIAMOV. Tous droits réservés.</p>
          <div className="flex items-center gap-6 text-sm text-brand-400">
            <Link href="/confidentialite" className="hover:text-white transition-colors">Politique de confidentialité</Link>
            <Link href="/cgu" className="hover:text-white transition-colors">CGU</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
