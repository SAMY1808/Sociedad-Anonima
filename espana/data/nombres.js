/* Nombres y apellidos por época y territorio. Los españoles llevan dos apellidos: el primero del padre y
   el segundo de la madre. Toda la gente del juego es ficticia. */
window.ESPANA = window.ESPANA || {};
(function (C) {
  const D = C.DATA = C.DATA || {};
  const w = s => s.split(/\s*,\s*/);

  /* Nombres castellanos por época de nacimiento: [hasta año, hombres, mujeres] */
  D.nombresCas = [
    [1900,
      w('José, Juan, Francisco, Antonio, Manuel, Pedro, Luis, Miguel, Ramón, Joaquín, Fernando, Santiago, Diego, Rafael, Domingo, Andrés, Bernardo, Gregorio, Ignacio, Tomás, Mariano, Vicente, Lorenzo, Agustín, Cayetano, Baltasar, Fermín, Facundo, Eugenio, Gaspar, Nicolás, Cristóbal'),
      w('María, Josefa, Francisca, Antonia, Manuela, Juana, Ana, Isabel, Teresa, Rosa, Dolores, Catalina, Magdalena, Paula, Petra, Rita, Bárbara, Rafaela, Margarita, Luisa, Clara, Josefina, Joaquina, Cayetana, Casilda, Eugenia, Inés, Leonor')],
    [1950,
      w('José, Juan, Francisco, Antonio, Manuel, Luis, Jesús, Ángel, Miguel, Pedro, Rafael, Ramón, Joaquín, Fernando, Carlos, Enrique, Emilio, Eduardo, Alfonso, Federico, Ricardo, Julián, Félix, Tomás, Rodrigo, Gonzalo, Álvaro, Jaime, Ignacio, Santiago, Javier, Salvador'),
      w('María, Carmen, Dolores, Josefa, Concepción, Pilar, Mercedes, Rosario, Antonia, Francisca, Teresa, Isabel, Ana, Luisa, Remedios, Encarnación, Amparo, Milagros, Margarita, Pura, Victoria, Elvira, Asunción, Consuelo, Soledad, Cristina, Rosa')],
    [1980,
      w('José, Juan, Antonio, Manuel, Francisco, Javier, Miguel Ángel, Jesús, Carlos, Pedro, Fernando, Luis, Ángel, Rafael, Jorge, Alberto, Enrique, Ricardo, Eduardo, Pablo, Alejandro, Ignacio, Andrés, Santiago, Juan Carlos, Gonzalo, Álvaro'),
      w('Carmen, Pilar, Isabel, Teresa, Mercedes, Rosa, Concepción, Montserrat, Cristina, Luisa, Julia, Rosario, Marisol, Begoña, Beatriz, Eva, Inés, Elena, Marta, Ana, Paloma, Alicia, Susana, Lourdes')],
    [2005,
      w('Daniel, David, Alejandro, Javier, Carlos, Sergio, Pablo, Adrián, Álvaro, Jorge, Raúl, Rubén, Miguel, Iván, Alberto, Víctor, Diego, Antonio, Manuel, Marcos, Ángel, Fernando, Óscar, Jesús, Guillermo'),
      w('Laura, Marta, Cristina, Ana, Sara, Paula, Lucía, Elena, Raquel, Beatriz, Patricia, Sandra, Silvia, Carmen, Alba, Nuria, Irene, Andrea, Rocío, Miriam, Marina, Lorena, Noelia, Ainhoa')],
    [9999,
      w('Hugo, Martín, Daniel, Pablo, Álvaro, Adrián, Lucas, Mateo, Alejandro, Javier, Diego, Marcos, Leo, Izan, Manuel, Carlos, Nicolás, Gonzalo, Bruno, Iker, Samuel, Mario, Ángel'),
      w('Lucía, Sofía, Martina, María, Paula, Julia, Valeria, Emma, Daniela, Alba, Carla, Sara, Noa, Vega, Claudia, Carmen, Alma, Lola, Irene, Candela')]
  ];
  /* Nombres compuestos habituales en los siglos XIX y XX */
  D.compuestosH = w('José María, Juan José, José Luis, José Antonio, Juan Carlos, Luis Miguel, Juan Manuel, Francisco Javier, José Ramón, Miguel Ángel, Juan Antonio');
  D.compuestosM = w('María del Carmen, María Dolores, María Josefa, María Teresa, Ana María, María Luisa, María del Pilar, María Concepción, María Jesús, Rosa María, María Antonia');

  D.nombresGrupo = {
    cat: { H: w('Jordi, Jaume, Pere, Joan, Josep, Marc, Francesc, Antoni, Ramon, Miquel, Lluís, Albert, Ferran, Xavier, Oriol, Pau, Narcís, Salvador, Ignasi, Enric, Martí, Arnau, Bernat'),
           M: w('Montserrat, Mercè, Núria, Roser, Maria, Teresa, Dolors, Carme, Pilar, Anna, Rosa, Neus, Eulàlia, Laia, Marta, Júlia, Clara, Assumpta, Rita') },
    eus: { H: w('Iñaki, Josu, Mikel, Ander, Aitor, Unai, Xabier, Koldo, Gorka, Iker, Jon, Eneko, Imanol, Txomin, Patxi, Joseba, Andoni, Íñigo, Beñat, Asier'),
           M: w('Amaia, Itziar, Arantxa, Begoña, Maite, Nerea, Garazi, Miren, Idoia, Izaskun, Leire, Ainhoa, Edurne, Estíbaliz, Maialen, Ane, Aintzane') },
    gal: { H: w('Xoán, Xosé, Antón, Manuel, Breixo, Brais, Iago, Pedro, Xurxo, Anxo, Suso, Roi, Moncho, Xabier, Lois'),
           M: w('Uxía, Noa, Xiana, Antía, Carme, Rosalía, Maruxa, Lucía, Sabela, Iria, Olalla, Mariña, Anxela, Branca') }
  };

  D.apellidos = {
    cas: w('García, Fernández, González, Rodríguez, López, Martínez, Sánchez, Pérez, Gómez, Martín, Jiménez, Ruiz, Hernández, Díaz, Moreno, Muñoz, Álvarez, Romero, Alonso, Gutiérrez, Navarro, Torres, Domínguez, Vázquez, Ramos, Gil, Ramírez, Serrano, Blanco, Suárez, Molina, Morales, Ortega, Delgado, Castro, Ortiz, Rubio, Marín, Sanz, Núñez, Iglesias, Medina, Garrido, Cortés, Castillo, Santos, Lozano, Guerrero, Cano, Prieto, Méndez, Cruz, Calvo, Gallego, Vidal, León, Márquez, Herrera, Peña, Flores, Cabrera, Campos, Vega, Fuentes, Carrasco, Díez, Reyes, Caballero, Nieto, Aguilar, Pascual, Herrero, Montero, Lorenzo, Hidalgo, Giménez, Ibáñez, Durán, Santiago, Benítez, Mora, Vicente, Vargas, Arias, Carmona, Crespo, Román, Pastor, Soto, Sáez, Velasco, Moya, Parra, Esteban, Bravo, Gallardo, Rojas'),
    noble: w('de Mendoza, de Silva, de Zúñiga, de la Cerda, de Lara, Osorio, Pimentel, Enríquez, Manrique, Sandoval, de Bazán, de Ayala, de Arellano, de Cárdenas, de Guevara, de Quiñones, de Velasco, Girón, de Toledo, de Córdoba, de Guzmán, Ponce de León, de Aragón, de Luna, de Rojas, de Figueroa, de Benavides, de Acuña, de Saavedra, de Montenegro'),
    cat: w('Puig, Vila, Serra, Ferrer, Roca, Soler, Vidal, Pujol, Casals, Mas, Grau, Costa, Font, Planas, Bosch, Pons, Camps, Rovira, Riera, Sala, Prat, Vilà, Garriga, Molins, Oliver, Capdevila, Mir, Masferrer, Comas, Sagrera'),
    eus: w('Etxeberria, Urrutia, Goikoetxea, Zubiri, Aguirre, Arana, Mendizábal, Olaizola, Uriarte, Iturbe, Bengoetxea, Zabala, Garmendia, Ibarra, Landa, Larrañaga, Elorza, Arrieta, Amézaga, Ugarte, Gorostiza, Lekuona, Otaegui, Salaberria, Zugasti'),
    gal: w('Fraga, Souto, Pazos, Lorenzo, Castro, Varela, Seoane, Rivas, Outeiro, Louro, Taboada, Lago, Mosquera, Neira, Barreiro, Vilas, Rey, Paz, Cabanas, Moure, Pereira, Quintas, Carballo, Mariño, Insua'),
    nor: w('Menéndez, Álvarez, Suárez, Cuesta, Rubiera, Llano, Prendes, Cobo, Setién, Obregón, Cuevas, Quevedo, Bustamante, Palacio, Herrera, Ceballos, Díaz, Fernández, Collado, Noriega'),
    can: w('Betancor, Perdomo, Déniz, Santana, Cabrera, Suárez, Ramírez, Hernández, Pérez, Rodríguez, Quintana, Henríquez, Medina, Armas, Cruz'),
    bal: w('Mir, Serra, Pons, Vich, Bauzá, Rosselló, Femenías, Colomar, Ferrer, Cardell, Moll, Seguí, Juan, Oliver, Sastre, Salvà, Ramis, Mulet'),
    val: w('Safont, Climent, Peris, Ferrandis, Gimeno, Tormo, Mora, Llopis, Monzó, Burguera, Sendra, Moliner, Ribera, Boix, Cervera, Ferrer, Soler, Part, Pastor'),
    nav: w('Zubiri, Iriarte, Goñi, Echeverría, Ezcurra, Aizpún, Urrutia, Elizalde, Irigoyen, Sarasa, Jiménez, Ruiz, Gil, Azcona, Redín, Munárriz')
  };

  /* Toponimia para dar nombre a fincas, pazos, bodegas y títulos de nobleza. */
  D.topoPrefijos = w('Villa, San, Santa, Torre, Puente, Monte, Peña, Valle, Casa, Río, Alto, Fuente, Campo, Santo, Sierra, Cerro');
  D.topoSufijos = w('alegre, mayor, real, blanca, florida, franca, nueva, verde, fuerte, hermosa, bella, dorada, del Rey, de Arriba, de Abajo, de la Sierra, del Campo, de los Caballeros, del Valle, del Río');

  /* Nombres de fincas por tipo de explotación */
  D.nombresFinca = {
    cortijo: w('La Alameda, Las Cuatro Torres, El Acebuche, Cortijo Grande, Los Almendros, La Dehesilla, El Quejigal'),
    olivar: w('El Olivarejo, Los Quintos, La Hacienda, El Pilar, Las Lomas, Los Pinos'),
    vina: w('El Viñedo, La Cañada, Los Majuelos, Valdehuerta, Las Cepas, La Solana'),
    cereal: w('Los Pegujales, La Ribera, El Llano, Las Eras, La Moheda, Los Barbechos'),
    huerta: w('La Huerta Grande, El Regadío, La Vega, Las Norias, El Azud'),
    dehesa: w('La Dehesa, Los Encinares, El Alcornocal, La Jara, Las Navas'),
    naranjos: w('Los Naranjos, El Azahar, La Alquería, El Marjal'),
    monte: w('El Pinar, La Sierra, El Robledal, La Umbría'),
    prado: w('El Prado Grande, La Vega, Los Praos, Les Cuestes'),
    masia: w('Mas Vell, Can Roca, Mas Pla, Can Fàbregas, Mas Rubió'),
    caserio: w('Etxeberria, Goikoa, Errota, Zubiaurre, Aldekoa'),
    pazo: w('Pazo de Souto, Pazo de Cima, Pazo de Vilar, Pazo de Outeiro, Pazo da Torre, Pazo de Mariño')
  };
})(window.ESPANA);
