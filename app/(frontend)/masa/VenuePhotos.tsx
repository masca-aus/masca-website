import Image from "next/image";
import styles from "./masa.module.css";

const commons = "https://commons.wikimedia.org/wiki/File:";
const photos = [
  {
    file: "sasana-kijang-complex", caption: "Sasana Kijang from above",
    alt: "The curved glass wings and central courtyard of Sasana Kijang surrounded by trees.",
    width: 1024, height: 680, author: "Ahmad Rithauddin",
    source: "https://www.flickr.com/photos/extrumedia/8555605540/", license: "2.0",
  },
  {
    file: "museum-facade", caption: "The museum façade at street level",
    alt: "Dark diagonal fins wrap the museum’s glass façade above a landscaped driveway.",
    width: 1440, height: 1345, author: "Vano111ru",
    source: commons + "Bank_Negara_Malaysia_Museum_and_Art_Gallery.jpg", license: "4.0",
  },
  {
    file: "economics-gallery", caption: "Inside the Economics Gallery",
    alt: "Visitors can walk between tall panels of historic Malaysian newspaper front pages.",
    width: 1440, height: 810, author: "凯乐",
    source: commons + "国家银行钱币博物馆（经济展厅）.jpg", license: "4.0",
  },
  {
    file: "museum-astrolabe", caption: "An astrolabe in the museum collection",
    alt: "An engraved brass astrolabe displayed upright on a wooden stand in a glass case.",
    width: 1440, height: 1080, author: "Wee Hong",
    source: commons + "Astrolabe_at_Bank_Negara_Malaysia_Museum_and_Art_Gallery.jpg", license: "4.0",
  },
];

export default function VenuePhotos() {
  return (
    <section id="venue-photos" aria-labelledby="venue-photos-heading" className={styles.venuePhotos}>
      <h3 id="venue-photos-heading">Around Sasana Kijang</h3>
      <div className={styles.photoGrid}>
        {photos.map(({ file, caption, alt, width, height, author, source, license }) => (
          <figure id={file} key={file}>
            <a href={`/masa/venue/${file}.webp`} aria-label={`View full photo: ${caption}`}>
              <Image src={`/masa/venue/${file}.webp`} width={width} height={height} alt={alt}
                sizes="(max-width: 620px) 89vw, (max-width: 1384px) 44vw, 604px" />
            </a>
            <figcaption>
              <strong>{caption}</strong>
              <span><a href={source}>{author}</a> · <a href={`https://creativecommons.org/licenses/by-sa/${license}/`}>CC BY-SA {license}</a></span>
            </figcaption>
          </figure>
        ))}
      </div>
      <a className={styles.textLink} href="https://www.hijjas.com/sasana-kijang/">See the architect’s photos of the forecourt and auditorium ↗</a>
    </section>
  );
}
