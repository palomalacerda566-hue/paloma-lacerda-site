import Header from '@/components/Header';
import WhatsAppFlutuante from '@/components/WhatsAppFlutuante';
import Animacoes from '@/experience/Animacoes';
import { CapComportamento, CapEntrada, CapEstatua, CapEstrategia, CapFinal, CapNotebook } from '@/chapters/Capitulos';
import Portfolio from '@/chapters/Portfolio';
import Contato from '@/sections/Contato';
import Rodape from '@/sections/Rodape';

/**
 * Rolagem normal, como qualquer site: cada parte se anima sozinha quando aparece
 * (a estátua tira os óculos, a rede se desenha, o notebook abre, o celular dispara o flash).
 */
export default function Home() {
  return (
    <>
      <Animacoes />
      <Header />
      <main id="conteudo">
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
