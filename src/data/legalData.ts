export interface LawCode {
  id: string;
  ley: string;
  nombre: string;
  arts: number;
  actualizado: string;
  categoria: string;
  descripcion: string;
  articulosClave: {
    numero: string;
    titulo: string;
    contenido: string;
  }[];
}

export interface LegalCitation {
  art: string;
  label: string;
  url: string;
  text: string;
}

export const MATERIAS = [
  { id: "Laboral", desc: "Ley 213/93, 5804/17", count: 342 },
  { id: "Civil", desc: "Ley 1183/85, 1/92", count: 521 },
  { id: "Penal", desc: "Ley 1160/97, 3440/08", count: 189 },
  { id: "Niñez", desc: "Ley 1680/01", count: 94 },
  { id: "Tributario", desc: "Ley 6380/19", count: 156 },
  { id: "Constitucional", desc: "CN 1992, Amparos", count: 78 }
];

export const CODIGOS_PARAGUAY: LawCode[] = [
  {
    id: "civil",
    ley: "Ley 1183/85",
    nombre: "Código Civil Paraguayo",
    arts: 2000,
    actualizado: "2024",
    categoria: "Civil",
    descripcion: "Rige las relaciones personales, contractuales, reales y sucesorias en la República del Paraguay.",
    articulosClave: [
      {
        numero: "Art. 276",
        titulo: "Prescripción Adquisitiva",
        contenido: "La posesión de buena fe y con justo título de una cosa mueble o inmueble hace adquirir su propiedad por el transcurso de diez años. Sin justo título y sin buena fe, se adquiere la propiedad a los veinte años continuos."
      },
      {
        numero: "Art. 671",
        titulo: "Buena Fe Contractual",
        contenido: "Los contratos deben celebrarse, interpretarse y ejecutarse de buena fe y de acuerdo con lo que las partes verosímilmente entendieron o pudieron entender, obrando con cuidado y previsión."
      },
      {
        numero: "Art. 673",
        titulo: "Requisitos de Validez",
        contenido: "Son requisitos indispensables para la validez de los contratos: a) el consentimiento de las partes; b) el objeto lícito; y c) la forma prescrita por la ley bajo pena de nulidad."
      },
      {
        numero: "Art. 715",
        titulo: "Fuerza Obligatoria de los Contratos",
        contenido: "Las convenciones hechas en los contratos forman para las partes una regla a la cual deben someterse como a la ley misma, y deben ser cumplidas de buena fe."
      }
    ]
  },
  {
    id: "laboral",
    ley: "Ley 213/93",
    nombre: "Código del Trabajo",
    arts: 431,
    actualizado: "Ley 5804/17",
    categoria: "Laboral",
    descripcion: "Norma las relaciones jurídicas entre trabajadores y empleadores, garantizando derechos fundamentales.",
    articulosClave: [
      {
        numero: "Art. 47",
        titulo: "Irrenunciabilidad de Derechos",
        contenido: "Todo pacto en cuya virtud el trabajador renuncie a los derechos que le confiere la ley, será nulo y no obligará a los contratantes, aunque se exprese en un convenio colectivo de trabajo o en cualquier otro documento."
      },
      {
        numero: "Art. 91",
        titulo: "Preaviso de Despido",
        contenido: "Cuando el contrato de trabajo por tiempo indefinido concluya por despido injustificado o retiro justificado, la parte que decida terminarlo dará aviso previo a la otra: a) De 30 días, si la antigüedad fuere menor a 1 año; b) De 45 días, si fuere de 1 a 5 años; c) De 60 días, si fuere de 5 a 10 años; d) De 90 días, si fuere de más de 10 años."
      },
      {
        numero: "Art. 97",
        titulo: "Indemnización por Antigüedad",
        contenido: "En caso de despido injustificado dispuesto por el empleador, habiendo o no mediado preaviso, éste deberá abonar al trabajador una indemnización equivalente a quince salarios diarios por cada año de servicio o fracción superior a seis meses."
      },
      {
        numero: "Art. 234",
        titulo: "Aguinaldo o Remuneración Anual Complementaria",
        contenido: "Queda establecida una remuneración anual complementaria o aguinaldo, equivalente a la doceava parte de las remuneraciones devengadas durante el año calendario a favor del trabajador en todo concepto. El aguinaldo es inembargable hasta el cincuenta por ciento y debe pagarse antes del 31 de diciembre."
      },
      {
        numero: "Art. 236",
        titulo: "Límites a las Retenciones y Descuentos",
        contenido: "No se podrán hacer retenciones o deducciones del salario del trabajador sin orden judicial o autorización escrita de este, y en ningún caso podrán exceder en su conjunto del treinta por ciento de la remuneración mensual."
      }
    ]
  },
  {
    id: "penal",
    ley: "Ley 1160/97",
    nombre: "Código Penal",
    arts: 320,
    actualizado: "Ley 3440/08",
    categoria: "Penal",
    descripcion: "Tipificación de hechos punibles, autoría, penas privativas de libertad y medidas cautelares.",
    articulosClave: [
      {
        numero: "Art. 105",
        titulo: "Homicidio Doloso",
        contenido: "El que matara a otro será castigado con pena privativa de libertad de cinco a quince años. En casos agravados previstos por los incisos del artículo, la pena privativa de libertad podrá ser aumentada hasta treinta años."
      },
      {
        numero: "Art. 187",
        titulo: "Estafa",
        contenido: "El que con la intención de obtener para sí o para un tercero un beneficio patrimonial indebido, mediante engaño sobre hechos o afirmación de hechos falsos, indujera a error y causara un perjuicio patrimonial, será castigado con pena privativa de libertad hasta cinco años o con multa."
      },
      {
        numero: "Art. 192",
        titulo: "Lesión de Confianza",
        contenido: "El que en base a una ley, resolución administrativa o acto jurídico tuviera que cuidar de un interés patrimonial ajeno y causara un perjuicio patrimonial, será castigado con pena privativa de libertad hasta cinco años o con multa."
      }
    ]
  },
  {
    id: "ninez",
    ley: "Ley 1680/01",
    nombre: "Código de la Niñez y Adolescencia",
    arts: 268,
    actualizado: "2023",
    categoria: "Niñez",
    descripcion: "Marco integral para la protección de derechos, régimen de alimentos, relacionamiento y guarda.",
    articulosClave: [
      {
        numero: "Art. 27",
        titulo: "Régimen de Relacionamiento",
        contenido: "El padre o la madre que no ejerza la guarda tiene el derecho y la obligación de mantener contacto y comunicación directa y regular con sus hijos. La fijación del régimen debe privilegiar siempre el Interés Superior del Niño."
      },
      {
        numero: "Art. 97",
        titulo: "Obligación de Alimentos",
        contenido: "El deber de prestar alimentos comprende la satisfacción de las necesidades físicas, de sustento, habitación, vestido, educación y asistencia médica integral para el menor."
      }
    ]
  },
  {
    id: "tributario",
    ley: "Ley 6380/19",
    nombre: "Modernización Tributaria - IRE, IDU, IRP",
    arts: 385,
    actualizado: "2024",
    categoria: "Tributario",
    descripcion: "Régimen tributario paraguayo: Impuesto a la Renta Empresarial, IVA, Dividendos y Renta Personal.",
    articulosClave: [
      {
        numero: "Art. 92",
        titulo: "Tasa del IRE General",
        contenido: "La tasa general del Impuesto a la Renta Empresarial (IRE) será del diez por ciento (10%) sobre la renta neta real determinada conforme a las disposiciones legales."
      },
      {
        numero: "Art. 80",
        titulo: "Impuesto al Valor Agregado (IVA)",
        contenido: "Grava la enajenación de bienes, la prestación de servicios excluidos los de carácter personal bajo relación de dependencia y la importación de bienes."
      }
    ]
  },
  {
    id: "reforma_civil",
    ley: "Ley 1/92",
    nombre: "Reforma Código Civil - Divorcio, Filiación",
    arts: 94,
    actualizado: "1992",
    categoria: "Civil",
    descripcion: "Reforma parcial del Código Civil en materia de matrimonio, divorcio vincular y derechos sucesorios conyugales.",
    articulosClave: [
      {
        numero: "Art. 4",
        titulo: "Divorcio Vincular",
        contenido: "El divorcio vincular disuelve el vínculo matrimonial y habilita a los cónyuges a contraer nuevas nupcias."
      },
      {
        numero: "Art. 25",
        titulo: "Sociedad Conyugal",
        contenido: "Los bienes adquiridos durante el matrimonio por cualquiera de los cónyuges a título oneroso pertenecen a la comunidad de gananciales."
      }
    ]
  }
];

export const FALLBACK_CHAT_DATABASE: Record<string, LegalCitation[]> = {
  Laboral: [
    {
      text: "El preaviso está regulado en el Art. 91 del Código Laboral (Ley 213/93). Para una antigüedad de 1 a 5 años corresponde 45 días de aviso. Si el empleador omite el preaviso, debe abonar el equivalente en dinero como indemnización sustitutiva, sin perjuicio de la indemnización por antigüedad del Art. 97 (15 salarios diarios por año o fracción > 6 meses).",
      art: "Art. 91 Ley 213/93",
      label: "Código Laboral - pj.gov.py",
      url: "https://www.pj.gov.py"
    },
    {
      text: "Según el Art. 234 del Código Laboral, el aguinaldo equivale a la doceava parte de las remuneraciones devengadas durante el año calendario. Es inembargable hasta el 50% y debe pagarse obligatoriamente antes del 31 de diciembre. En caso de retiro o despido, se calcula la parte proporcional devengada hasta el último día.",
      art: "Art. 234 Ley 213/93",
      label: "Art. 234 - Liquidación",
      url: "https://www.pj.gov.py"
    },
    {
      text: "Conforme al Art. 47 del Código del Trabajo, todo pacto o cláusula donde el trabajador renuncie anticipadamente a derechos reconocidos por ley es nula de pleno derecho. Las cláusulas de penalización por renuncia voluntaria sin acreditación fehaciente de gastos también infringen el Art. 62 inc. j.",
      art: "Art. 47 Ley 213/93",
      label: "Art. 47 Irrenunciabilidad",
      url: "https://www.pj.gov.py"
    }
  ],
  Civil: [
    {
      text: "El Art. 276 del Código Civil (Ley 1183/85) establece que la prescripción adquisitiva de inmuebles es de 20 años sin justo título, y de 10 años con justo título y buena fe. Se interrumpe por demanda judicial debidamente notificada o por reconocimiento expreso o tácito del poseedor.",
      art: "Art. 276 Ley 1183/85",
      label: "Código Civil - pj.gov.py",
      url: "https://www.pj.gov.py"
    },
    {
      text: "En materia de contratos, el Art. 715 consagra que las convenciones forman para las partes una regla equiparable a la ley misma. Sin embargo, en caso de cláusulas leoninas o lesivas, procede la acción de nulidad o reajuste conforme al Art. 671 y 673 del Código Civil.",
      art: "Art. 715 Ley 1183/85",
      label: "Fuerza Contractual",
      url: "https://www.pj.gov.py"
    }
  ],
  Penal: [
    {
      text: "El Art. 105 del Código Penal Paraguayo (Ley 1160/97, modificada por Ley 3440/08) tipifica el homicidio doloso con pena privativa de libertad de 5 a 25 años. La tentativa se juzga conforme al Art. 26 con atenuación facultativa conforme al marco penal del hecho consumado.",
      art: "Art. 105 Ley 1160/97",
      label: "Código Penal - pj.gov.py",
      url: "https://www.pj.gov.py"
    },
    {
      text: "El hecho punible de Estafa (Art. 187 CP) exige error inducido mediante ardid o engaño sobre hechos ciertos o falsos, con disposición patrimonial perjudicial. Si concurre relación de administración o confianza especial, puede subsumirse subsidiariamente bajo Lesión de Confianza (Art. 192 CP).",
      art: "Art. 187 Ley 1160/97",
      label: "pj.gov.py - Penal",
      url: "https://www.pj.gov.py"
    }
  ],
  Niñez: [
    {
      text: "Conforme al Art. 27 del Código de la Niñez y la Adolescencia (Ley 1680/01), el régimen de relacionamiento debe fijarse privilegiando el principio rector del Interés Superior del Niño. El incumplimiento reiterado e injustificado puede ser causal de apercibimiento o revisión de la guarda.",
      art: "Art. 27 Ley 1680/01",
      label: "Código Niñez - pj.gov.py",
      url: "https://www.pj.gov.py"
    },
    {
      text: "La prestación alimentaria (Art. 97 y concordantes) se fija considerando el caudal económico de los obligados y las necesidades del alimentado. La jurisprudencia del fuero de la Niñez de la Capital estipula habitualmente entre el 15% al 25% del salario por hijo con tope legal.",
      art: "Art. 97 Ley 1680/01",
      label: "Alimentos CNA",
      url: "https://www.pj.gov.py"
    }
  ],
  Tributario: [
    {
      text: "El Art. 92 de la Ley 6380/19 establece que el IRE (Impuesto a la Renta Empresarial) tiene una tasa general del 10%. Para que un gasto sea deducible debe ser debidamente documentado con comprobante legal timbrado y ser necesario para obtener y mantener la fuente productora.",
      art: "Art. 92 Ley 6380/19",
      label: "Ley 6380 - SET",
      url: "https://www.set.gov.py"
    },
    {
      text: "El Impuesto a los Dividendos y Utilidades (IDU) retiene el 8% para residentes en Paraguay y el 15% para no residentes cuando se ponen a disposición utilidades de sociedades comerciales conforme a los Arts. 40 al 46 de la Ley 6380/19.",
      art: "Art. 40 Ley 6380/19",
      label: "Régimen IDU - SET",
      url: "https://www.set.gov.py"
    }
  ],
  Constitucional: [
    {
      text: "El Art. 133 de la Constitución Nacional de 1992 consagra la Acción de Amparo como garantía sumaria para proteger derechos constitucionales vulnerados de forma ilegítima. La acordada reglamentaria de la CSJ exige interposición dentro de los plazos perentorios hábiles.",
      art: "Art. 133 CN 1992",
      label: "Constitución Nacional",
      url: "https://www.pj.gov.py"
    },
    {
      text: "El Art. 132 de la CN prevé la Acción y Excepción de Inconstitucionalidad ante la Sala Constitucional de la Corte Suprema de Justicia respecto a leyes o actos normativos que colisionen con los preceptos de la Carta Magna.",
      art: "Art. 132 CN 1992",
      label: "Inconstitucionalidad CSJ",
      url: "https://www.pj.gov.py"
    }
  ]
};
