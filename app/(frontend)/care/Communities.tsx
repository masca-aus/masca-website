import type { Postcard } from "@/features/care/postcards";
import { stateStamps } from "@/features/care/stamps";
import CommunityPostcard from "./CommunityPostcard";
import StampGrid from "./StampGrid";
import styles from "./care.module.css";
export default function Communities({
  cards,
  intro,
}: {
  cards: Postcard[];
  intro: { heading: string; intro: string };
}) {
  return (
    <section
      id="communities"
      className={styles.communities}
      aria-labelledby="community-title"
    >
      <div className={`container ${styles.section}`}>
        <h2 id="community-title">{intro.heading}</h2>
        <p>{intro.intro}</p>
        <StampGrid>
          {cards.map((card, i) => (
            <CommunityPostcard
              key={stateStamps[i].code}
              index={i}
              card={card}
            />
          ))}
        </StampGrid>
      </div>
    </section>
  );
}
