import { asset, site } from '@/config/site';

export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="container rodape__linha">
        <p className="kick kick--ouro">Paloma Lacerda · Estratégia · Criatividade · Negócios</p>
        <nav className="rodape__links" aria-label="Rodapé">
          {site.instagram && (
            <a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          )}
          <a href={asset('/privacidade/')}>Política de privacidade</a>
          <span>© {new Date().getFullYear()} {site.nome}</span>
        </nav>
      </div>
    </footer>
  );
}
