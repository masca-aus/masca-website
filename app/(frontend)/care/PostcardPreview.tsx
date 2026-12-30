"use client";

import { usePostcards } from "@/app/cares-cms-preview/postcards";
import CommunityPostcard from "./CommunityPostcard";
import { stateStamps } from "./StateCommunities";
import { Wording } from "./Guides";
import styles from "./care.module.css";

export default function PostcardPreview() {
  const cards = usePostcards();
  return (
    <section
      id="communities"
      className={styles.communities}
      aria-labelledby="community-title"
    >
      <div className={`container ${styles.section}`}>
        <h2 id="community-title">
          <Wording id="s3" field="title">
            Find your people
          </Wording>
        </h2>
        <p>
          <Wording id="s3" field="description">
            Choose your state or territory to connect with Malaysian students
            nearby.
          </Wording>
        </p>
        <div className={styles.stamps}>
          {cards.map((card, i) => (
            <CommunityPostcard
              key={stateStamps[i].code}
              index={i}
              card={card}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
