package com.orbittrack.backend.article;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class AstronomyFactService {

    private final List<AstronomyFact> facts = List.of(
        new AstronomyFact(
            "Le savais-tu ? La lumière du Soleil",
            "La lumière du Soleil met environ 8 minutes et 20 secondes pour atteindre la Terre.",
            "NASA",
            "https://science.nasa.gov/sun/facts/"
        ),
        new AstronomyFact(
            "Le savais-tu ? Une journée sur Vénus",
            "Vénus met environ 243 jours terrestres pour effectuer une rotation sur elle-même, plus longtemps que ses 225 jours terrestres de révolution autour du Soleil.",
            "NASA",
            "https://science.nasa.gov/venus/venus-facts/"
        ),
        new AstronomyFact(
            "Le savais-tu ? Jupiter",
            "Jupiter est la plus grande planète du système solaire.",
            "NASA",
            "https://science.nasa.gov/jupiter/jupiter-facts/"
        )
        ,new AstronomyFact("Les anneaux de Saturne", "Les anneaux de Saturne sont principalement composés de particules de glace et de roche.", "NASA", "https://science.nasa.gov/saturn/facts/")
        ,new AstronomyFact("La planète Mars", "Mars possède deux petits satellites naturels, Phobos et Déimos.", "NASA", "https://science.nasa.gov/mars/facts/")
        ,new AstronomyFact("Neptune", "Neptune est la huitième planète à partir du Soleil.", "NASA", "https://science.nasa.gov/neptune/facts/")

        ,new AstronomyFact("Les trous noirs",
            "Un trou noir possède une région appelée horizon des événements, au-delà de laquelle la lumière ne peut plus s'échapper.",
            "NASA", "https://science.nasa.gov/universe/black-holes/")
        ,new AstronomyFact("Notre galaxie",
            "Le système solaire appartient à la Voie lactée, une galaxie spirale barrée.",
            "NASA", "https://science.nasa.gov/universe/galaxies/")
        ,new AstronomyFact("La naissance des étoiles",
            "Les étoiles se forment lorsque des régions de nuages de gaz et de poussière s'effondrent sous l'effet de la gravité.",
            "NASA", "https://science.nasa.gov/universe/stars/")
        ,new AstronomyFact("Les phases de la Lune",
            "Les phases de la Lune dépendent de la position relative du Soleil, de la Terre et de la Lune.",
            "NASA", "https://science.nasa.gov/moon/moon-phases/")
        ,new AstronomyFact("Les exoplanètes",
            "Une exoplanète est une planète située en dehors de notre système solaire.",
            "NASA", "https://science.nasa.gov/exoplanets/")
        ,new AstronomyFact("Les comètes",
            "Les comètes sont des corps riches en glace et en poussière qui peuvent développer une queue en approchant du Soleil.",
            "NASA", "https://science.nasa.gov/solar-system/comets/")
        ,new AstronomyFact("Le télescope James Webb",
            "Le télescope spatial James Webb observe principalement l'univers dans l'infrarouge.",
            "NASA", "https://science.nasa.gov/mission/webb/")
        ,new AstronomyFact("Les astéroïdes",
            "De nombreux astéroïdes du système solaire se trouvent entre les orbites de Mars et de Jupiter.",
            "NASA", "https://science.nasa.gov/solar-system/asteroids/")
    );

    public List<AstronomyFact> getFacts() { return facts; }

    public AstronomyFact getRandomFact() {
        int index = ThreadLocalRandom.current().nextInt(facts.size());
        return facts.get(index);
    }
}
