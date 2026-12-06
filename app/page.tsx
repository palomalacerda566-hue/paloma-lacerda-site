import Header from '@/components/Header';
import WhatsAppFlutuante from '@/components/WhatsAppFlutuante';
import Experiencia from '@/experience/Experiencia';
import { CapComportamento, CapEntrada, CapEstatua, CapEstrategia, CapFinal, CapNotebook } from '@/chapters/Capitulos';
import Portfolio from '@/chapters/Portfolio';
import Contato from '@/sections/Contato';
import Rodape from '@/sections/Rodape';

/**
 * Uma única história: o <Experiencia/> é o palco fixo; os capítulos abaixo
 * são o "roteiro" que a rolagem percorre. Cada capítulo fica preso na tela
 * (sticky) enquanto o palco se transforma.
 */
export default function Home() {
  return (
    <>
      <Experiencia />
      <Header />
      <main id="conteudo" className="roteiro">
        <CapEntrada />
        <CapEstatua />
        <CapComportamento />
        <CapNotebook />
        <CapEstrategia />
        <Portfolio />
        <Contato />
        <CapFinal />
      </main>
      <Rodape />
      <WhatsAppFlutuante />
    </>
  );
}
