import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Col 1: Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-teal-500/20">
                J
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                Joymee<span className="text-teal-400">.uz</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Ведущий сервис онлайн-объявлений недвижимости в Узбекистане. Продажа, аренда и посуточная аренда квартир, новостроек, домов и офисов.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <span className="px-3 py-1 bg-slate-800 text-slate-300 text-xs font-semibold rounded-lg border border-slate-700 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Безопасные сделки
              </span>
              <span className="px-3 py-1 bg-slate-800 text-slate-300 text-xs font-semibold rounded-lg border border-slate-700">
                🇺🇿 Ташкент 2026
              </span>
            </div>
          </div>

          {/* Col 2: By Cities */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Города
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/search?city=Ташкент" className="hover:text-white transition-colors">
                  Недвижимость Ташкента
                </Link>
              </li>
              <li>
                <Link to="/search?city=Самарканд" className="hover:text-white transition-colors">
                  Квартиры в Самарканде
                </Link>
              </li>
              <li>
                <Link to="/search?city=Бухара" className="hover:text-white transition-colors">
                  Дома и дачи в Бухаре
                </Link>
              </li>
              <li>
                <Link to="/search?city=Фергана" className="hover:text-white transition-colors">
                  Объявления в Фергане
                </Link>
              </li>
              <li>
                <Link to="/search?city=Андижан" className="hover:text-white transition-colors">
                  Недвижимость Андижана
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Categories */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Категории
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/search?category=apartment" className="hover:text-white transition-colors">
                  Продажа квартир
                </Link>
              </li>
              <li>
                <Link to="/search?type=rent&category=apartment" className="hover:text-white transition-colors">
                  Аренда квартир
                </Link>
              </li>
              <li>
                <Link to="/search?category=newbuild" className="hover:text-white transition-colors">
                  Новостройки под ключ
                </Link>
              </li>
              <li>
                <Link to="/search?category=house" className="hover:text-white transition-colors">
                  Дома и Коттеджи
                </Link>
              </li>
              <li>
                <Link to="/search?category=commercial" className="hover:text-white transition-colors">
                  Коммерческая недвижимость
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contacts */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Контакты
            </h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-1" />
                <span>г. Ташкент, Шайхантахурский р-н, ул. Навои, 14A</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                <span className="text-white font-medium">+998 (71) 200-00-00</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                <span>support@joymee.uz</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Joymee.uz. Все права защищены. ООО «Joymee Real Estate».</p>
          <div className="flex gap-6">
            <span className="hover:underline cursor-pointer">Пользовательское соглашение</span>
            <span className="hover:underline cursor-pointer">Политика конфиденциальности</span>
            <span className="hover:underline cursor-pointer">Карта сайта</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
