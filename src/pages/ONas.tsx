// src/pages/ONas.tsx
import type { ReactNode } from 'react';
import PageLayout from '../components/PageLayout';
import Section from '../components/Section';
import Grid from '../components/Grid';
import LazyImage from '../components/LazyImage';
import type { TeamMember } from '../types/content';
import './ONas.css';

interface Donor {
  id: number;
  name: string;
  description: ReactNode;
  logo: string;
  url: string;
}

interface Partner {
  id: number;
  /** Organisation name: the logo's alt text and the label of its link. Not shown on the page. */
  name: string;
  logo: string;
  url: string;
}

interface LogoCardProps {
  name: string;
  logo: string;
  url: string;
  /** Text under the logo; without it the card shows only the logo. */
  description?: ReactNode;
}

/** Linked logo card used for both donors and partners. */
const LogoCard = ({ name, logo, url, description }: LogoCardProps) => (
  <div className="partner-card">
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="partner-logo aspect-16-9"
      // The logo image loads only when scrolled into view, so the link
      // carries the name itself for screen readers.
      aria-label={name}
    >
      <LazyImage src={logo} alt={name} />
    </a>
    {/* Logo-only cards keep the empty strip for the same card shape. */}
    <div className="partner-info">
      {description !== undefined && (
        <>
          <h5>{name}</h5>
          <p>{description}</p>
        </>
      )}
    </div>
  </div>
);

const ONas = () => {
  // 🔹 TÍM
  const teamMembers: TeamMember[] = [
    {
      id: 1,
      name: 'Janko Šimko',
      position: 'Zakladateľ a lektor',
      photo: '/images/janko_1.webp',
      bio: 'Janko je dušou Plameniakov. S rokmi skúseností v hudbe, cirkusovom umení a pedagogike vedie väčšinu kurzov a vystúpení. Hudbe sa venuje od 7 rokov a aktuálne študuje ročný kurz muzikoterapie v Ostrave. Zároveň pôsobil ako lektor v najväčšej cirkusovej škole v Austrálii a svoje nadobudnuté skúsenosti teraz pretavuje do organizovania a učenia mnohých podujatí naprieč Slovenskom. V minulom roku bol menovaný aj za ambasádora Česko-Slovenskej skupiny pre mladý a sociálny cirkus Cirkonet.',
      social: [
        { icon: 'envelope', url: 'mailto:info@plameniaky.sk' },
        { icon: 'instagram', url: 'https://www.instagram.com/janko.showman' },
        { icon: 'facebook', url: 'https://www.facebook.com/Janko.Showman' }
      ]
    },
    /*{
      id: 2,
      name: 'Vsevolod Petrov',
      position: 'Lektor nového cirkusu a klaun',
      photo: '/images/seva_4.webp',
      bio: 'Slovensko-ukrajinský cirkusový umelec, klaun, mím, hudobník aj technicky smerovaný chlap. Člen Asociácie profesionálnych mímov Slovenska a slovenského Cirkonetu, od roku 2023 pôsobí ako lektor na cirkusovom krúžku v Dolnom Kubine. Od malička sa pohybuje v umení a má za sebou veľa rôznych umeleckých festivalov a podujatí. Je žiakom slovenského míma Miroslava Kasprzyka, Theatru DEREVO a ďalších.',
      social: [
        { icon: 'instagram', url: 'https://www.instagram.com/vesel0v0d' }
      ]
    },*/
    {
      id: 3,
      name: 'Suzanne Verschueren',
      position: 'Lektorka',
      photo: '/images/suzanne.jpg',
      bio: 'Suzanne je certifikovaná cirkusová inštruktorka pochádzajúca z Belgicka. V poslednej dobe prichádza na chuť aj vystupovaniu, vo voľnom čase rada balansuje. Veľkú radosť jej robí aj hľadanie nových spôsobov, ako kreatívne pristupovať k rôznym cirkusovým disciplínam. Okrem kurzu balansovania pre Cirkuskus vedie od roku 2020 organizáciu festivalu Svetový deň cirkusu.',
      social: [
        { icon: 'instagram', url: 'https://www.instagram.com/suzy_projects' },

      ]
    },

  ];

  // 🔹 DONORI
  const donors: Donor[] = [
   {
      id: 1,
      name: 'Interreg SK-CZ: Fond malých projektov',
      description:(
        <>
        Podpora projektu {' '}
         <a
        href="https://plameniaky.sk/cirkus-spaja-svety"
        target="_blank"
        rel="noopener noreferrer"
      >
        Cirkus spája svety
        </a>: Medzinárodná mládežnícka výmena v rokoch 2026 - 2027
        </>
      ),
      
      logo: '/images/logo/int_vyska.png',
      url: 'https://www.sk-cz.eu/'
    },
     {
      id: 2,
      name: 'Nadácia E.SK',
      description: 'Bezchybné melódie v rokoch 2026 - 2027',
      logo: '/images/logo/esk.png',
      url: 'https://nadaciaesk.sk/'
    },
        {
      id: 3,
      name: 'Mesto Dolný Kubín',
      description: 'Podpora našej činnosti v roku 2026',
      logo: '/images/mesto_dk3.webp',
      url: 'https://www.dolnykubin.sk/'
    },
  
    {
      id: 4,
      name: 'Fond na podporu umenia',
      description: 'Podpora letného tábora 2025',
      logo: '/images/fpu.webp',
      url: 'https://www.fpu.sk/'
    },
   {
      id: 5,
      name: 'Medzinárodný vyšehradský fond',
      description: (
        
        <>
        Podpora projektu {' '}
         <a
        href="https://www.summertimemusic.sk/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Summer Time Music 2025
        </a>
        </>
      ),
      logo: '/images/visegrad2.webp',
      url: 'https://www.visegradfund.org/'
    },

  ];

  // 🔹 PARTNERI
  const partners: Partner[] = [
    

    {
      id: 2,   
      name: 'CirKusKus',
      logo: '/images/ckk.webp',
      url: 'https://www.cirkuskus.sk/'
    },
     {
      id: 3,   
      name: 'Trapiti',
      logo: '/images/logo/trapiti_logo.webp',
      url: 'https://www.trapiti.eu/'
    },
         {
      id: 4,   
      name: 'Kaukliar',
      logo: '/images/logo/kaukliar_logo.webp',
      url: 'https://www.kaukliar.sk/'
    },
             {
      id: 5,   
      name: 'Divadelný svet',
      logo: '/images/logo/divadelny_svet_logo.webp',
      url: 'https://www.divadelnysvet.com/'
    },
        {
      id: 1,   
      name: 'Edukos',
      logo: '/images/logo/edukos_logo.webp',
      url: 'https://www.edukos.sk/'
    },
  ];

  return (
    <PageLayout title="O nás">
      {/* Kto sme */}
      <Section>
        <div className="mission-section">
          <div className="mission-text">
            <h2>Kto sme?</h2>
            <p>
             Plameniaky sú skupina nadšencov, umelcov a organizátorov, ktorých spája láska k novému cirkusu, hudbe a práci s ľuďmi. Od roku 2020 prinášame radosť z pohybu, kreativity a spoločných zážitkov deťom, mladým aj dospelým.
            </p>
            <p>
              Našou filozofiou je vytvárať bezpečný a podporujúci priestor, kde môže každý objaviť a rozvíjať svoj skrytý potenciál, či už ide o žonglovanie, akrobaciu, hudbu alebo jednoducho radosť zo spoločného tvorenia. Veríme v silu zážitku a neformálneho vzdelávania.
            </p>
            <p>
               Naším poslaním je šíriť pozitívnu energiu, podporovať kreativitu, fyzické a duševné zdravie prostredníctvom umenia a hry. Chceme byť miestom, kde sa ľudia stretávajú, učia sa nové veci a spoločne rastú.
            </p>
          </div>
          <div className="mission-image aspect-4-3">
            <LazyImage src="/images/plameniaky.webp" alt="Tím Plameniakov v akcii" />
          </div>
        </div>
      </Section>

      {/* NÁŠ TÍM */}
      <Section title="Náš tím" background="alt" width="wide">
        <Grid type="fluid" minWidth="280px" gap="medium" centered>
          {teamMembers.map(member => (
            <div className="team-member" key={member.id}>
              <div className="member-photo aspect-1-1">
                <LazyImage src={member.photo} alt={member.name} />
              </div>
              <div className="member-info">
                <h3>{member.name}</h3>
                <p className="member-position">{member.position}</p>
                <p className="member-bio">{member.bio}</p>
              </div>
            </div>
          ))}
        </Grid>
      </Section>

      {/* DONORI */}
      <Section title="Donori" width="wide">
        <Grid type="fluid" minWidth="220px" gap="medium" centered>
          {donors.map(donor => (
            <LogoCard key={donor.id} name={donor.name} logo={donor.logo} url={donor.url} description={donor.description} />
          ))}
        </Grid>
      </Section>

      {/* PARTNERI */}
      <Section title="Partneri" width="wide">
        <Grid type="fluid" minWidth="220px" gap="medium" centered>
          {partners.map(partner => (
            <LogoCard key={partner.id} name={partner.name} logo={partner.logo} url={partner.url} />
          ))}
        </Grid>
      </Section>
    </PageLayout>
  );
};

export default ONas;