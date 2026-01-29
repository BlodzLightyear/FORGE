import type { MuscleGroup, Equipment } from '$lib/types';

export interface Exercise {
	id: string;
	name: string;
	description: string;
	muscleGroups: MuscleGroup[];
	equipment: Equipment;
	difficulty: 'beginner' | 'intermediate' | 'advanced';
	instructions: string[];
	tips: string[];
	mediaUrls?: {
		thumbnail?: string;
		video?: string;
		gif?: string;
	};
}

export const exercises: Exercise[] = [
	// === PECHO (Chest) ===
	{
		id: '1',
		name: 'Press Banca',
		description: 'Ejercicio fundamental para desarrollar el pectoral mayor, deltoides anterior y tríceps. Es uno de los movimientos más efectivos para ganar fuerza y masa muscular en el tren superior.',
		muscleGroups: ['chest', 'triceps', 'shoulders'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate en el banco con los pies firmemente apoyados en el suelo',
			'Agarra la barra con las manos a una distancia ligeramente mayor que el ancho de los hombros',
			'Levanta la barra del rack y mantenla sobre tu pecho con los brazos extendidos',
			'Baja la barra de forma controlada hasta que toque ligeramente tu pecho',
			'Empuja la barra hacia arriba hasta la posición inicial'
		],
		tips: [
			'Mantén los omóplatos retraídos durante todo el movimiento',
			'No rebotes la barra en el pecho',
			'Exhala al empujar y inhala al bajar',
			'Mantén las muñecas rectas y alineadas con los antebrazos'
		]
	},
	{
		id: '22',
		name: 'Press Banca Inclinado',
		description: 'Variación del press de banca que enfatiza la porción superior del pectoral mayor y los deltoides anteriores.',
		muscleGroups: ['chest', 'shoulders', 'triceps'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Ajusta el banco a un ángulo de 30-45 grados',
			'Acuéstate con la espalda bien apoyada en el banco',
			'Agarra la barra con agarre medio, ligeramente más ancho que los hombros',
			'Baja la barra hacia la parte superior del pecho',
			'Empuja hacia arriba hasta extender los brazos'
		],
		tips: [
			'No uses un ángulo demasiado pronunciado para evitar sobrecargar los hombros',
			'Mantén el core activado durante todo el movimiento',
			'Controla el descenso de la barra'
		]
	},
	{
		id: '23',
		name: 'Press Banca Declinado',
		description: 'Variación que enfatiza la porción inferior del pectoral mayor.',
		muscleGroups: ['chest', 'triceps'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Ajusta el banco a un ángulo declinado de 15-30 grados',
			'Asegura los pies en los soportes',
			'Agarra la barra y bájala hacia la parte inferior del pecho',
			'Empuja hacia arriba controladamente'
		],
		tips: [
			'Usa menos peso que en press plano al principio',
			'Asegúrate de que los pies estén bien sujetos',
			'Controla bien la barra durante todo el movimiento'
		]
	},
	{
		id: '24',
		name: 'Press con Mancuernas',
		description: 'Permite mayor rango de movimiento y trabaja cada lado independientemente, mejorando la estabilidad y corrigiendo desequilibrios.',
		muscleGroups: ['chest', 'triceps', 'shoulders'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate en el banco con una mancuerna en cada mano',
			'Sostén las mancuernas a los lados del pecho con los codos a 45 grados',
			'Empuja las mancuernas hacia arriba hasta que se toquen en la parte superior',
			'Baja controladamente hasta la posición inicial'
		],
		tips: [
			'Junta las mancuernas en la parte superior para máxima contracción',
			'No dejes caer las mancuernas bruscamente',
			'Mantén los codos a 45 grados del cuerpo'
		]
	},
	{
		id: '25',
		name: 'Aperturas con Mancuernas',
		description: 'Ejercicio de aislamiento que estira y contrae el pectoral a través de un amplio rango de movimiento.',
		muscleGroups: ['chest'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Acuéstate en el banco con mancuernas sobre el pecho, palmas enfrentadas',
			'Con los codos ligeramente flexionados, baja los brazos en arco hacia los lados',
			'Desciende hasta sentir un estiramiento en el pecho',
			'Regresa las mancuernas al centro en el mismo arco'
		],
		tips: [
			'Mantén una ligera flexión en los codos durante todo el movimiento',
			'No uses demasiado peso, enfócate en el estiramiento',
			'Imagina que abrazas un árbol grande'
		]
	},
	{
		id: '7',
		name: 'Fondos',
		description: 'Ejercicio compuesto de peso corporal que trabaja intensamente el pecho inferior, tríceps y deltoides anteriores.',
		muscleGroups: ['chest', 'triceps', 'shoulders'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Sujétate en las barras paralelas con los brazos extendidos',
			'Inclina el torso ligeramente hacia adelante para enfatizar el pecho',
			'Baja el cuerpo doblando los codos hasta que los hombros estén por debajo de los codos',
			'Empuja hacia arriba hasta extender los brazos completamente'
		],
		tips: [
			'Para más pecho, inclínate hacia adelante',
			'Para más tríceps, mantén el torso vertical',
			'No bajes demasiado si tienes problemas de hombro',
			'Añade peso con cinturón cuando domines el ejercicio'
		]
	},
	{
		id: '26',
		name: 'Cruces en Polea',
		description: 'Ejercicio de aislamiento para el pecho que permite tensión constante durante todo el movimiento.',
		muscleGroups: ['chest'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Colócate en el centro de la máquina de poleas con los brazos abiertos',
			'Agarra las asas con las palmas hacia abajo',
			'Lleva las manos hacia adelante y abajo hasta que se crucen frente al cuerpo',
			'Regresa controladamente a la posición inicial'
		],
		tips: [
			'Mantén una ligera flexión en los codos',
			'Aprieta el pecho al final del movimiento',
			'Controla tanto la fase positiva como la negativa'
		]
	},
	{
		id: '27',
		name: 'Flexiones',
		description: 'Ejercicio clásico de peso corporal para desarrollar el pecho, hombros y tríceps sin necesidad de equipamiento.',
		muscleGroups: ['chest', 'triceps', 'shoulders', 'core'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Colócate en posición de plancha con las manos a la anchura de los hombros',
			'Mantén el cuerpo recto desde la cabeza hasta los talones',
			'Baja el pecho hacia el suelo flexionando los codos',
			'Empuja hacia arriba hasta extender los brazos'
		],
		tips: [
			'No dejes que las caderas se hundan',
			'Mantén los codos a 45 grados del cuerpo',
			'Para hacerlo más fácil, hazlo de rodillas',
			'Para más dificultad, eleva los pies'
		]
	},

	// === ESPALDA (Back) ===
	{
		id: '3',
		name: 'Peso Muerto',
		description: 'El rey de los ejercicios compuestos. Trabaja prácticamente todo el cuerpo con énfasis en la cadena posterior: espalda baja, glúteos, isquiotibiales y trapecios.',
		muscleGroups: ['back', 'hamstrings', 'glutes', 'core'],
		equipment: 'barbell',
		difficulty: 'advanced',
		instructions: [
			'Párate con los pies a la anchura de las caderas, barra sobre los cordones de los zapatos',
			'Agarra la barra con agarre prono o mixto, manos fuera de las rodillas',
			'Baja las caderas, pecho arriba, espalda recta',
			'Levanta empujando con las piernas y extendiendo las caderas',
			'Bloquea arriba apretando glúteos, luego baja controladamente'
		],
		tips: [
			'La barra debe viajar pegada al cuerpo todo el tiempo',
			'Activa los dorsales antes de levantar',
			'No redondees la espalda bajo ninguna circunstancia',
			'Respira profundo y mantén el core firme'
		]
	},
	{
		id: '5',
		name: 'Remo con Barra',
		description: 'Ejercicio compuesto fundamental para desarrollar espesor en la espalda, trabajando dorsales, romboides, trapecios y bíceps.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Inclínate hacia adelante con las rodillas ligeramente flexionadas',
			'Mantén la espalda recta, casi paralela al suelo',
			'Agarra la barra con agarre prono a la anchura de los hombros',
			'Tira de la barra hacia el abdomen bajo apretando los omóplatos',
			'Baja controladamente hasta extender los brazos'
		],
		tips: [
			'Evita usar impulso o balanceo',
			'Aprieta los omóplatos al final del movimiento',
			'Mantén los codos cerca del cuerpo',
			'No subas el torso durante el tirón'
		]
	},
	{
		id: '6',
		name: 'Dominadas',
		description: 'Ejercicio rey para desarrollar la anchura de la espalda. Trabaja los dorsales, redondo mayor, bíceps y antebrazos.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Agarra la barra con las manos más anchas que los hombros, palmas hacia adelante',
			'Cuélgate con los brazos completamente extendidos',
			'Tira del cuerpo hacia arriba hasta que la barbilla supere la barra',
			'Baja controladamente hasta la extensión completa'
		],
		tips: [
			'Inicia el movimiento retrayendo los omóplatos',
			'Imagina que llevas los codos hacia las caderas',
			'Evita balancear el cuerpo',
			'Si no puedes hacerlas, usa bandas de asistencia o máquina'
		]
	},
	{
		id: '8',
		name: 'Jalón al Pecho',
		description: 'Alternativa a las dominadas que permite ajustar la carga. Excelente para desarrollar la anchura del dorsal.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en la máquina y ajusta las almohadillas de los muslos',
			'Agarra la barra ancha con las palmas hacia adelante',
			'Inclina ligeramente el torso hacia atrás',
			'Tira de la barra hacia la parte superior del pecho',
			'Regresa controladamente a la posición inicial'
		],
		tips: [
			'No te inclines demasiado hacia atrás',
			'Concéntrate en tirar con los codos, no con las manos',
			'Aprieta los dorsales en la parte inferior del movimiento'
		]
	},
	{
		id: '28',
		name: 'Remo con Mancuerna',
		description: 'Ejercicio unilateral que permite trabajar cada lado de la espalda de forma independiente, ideal para corregir desequilibrios.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Apoya una rodilla y una mano en el banco',
			'Mantén la espalda plana y paralela al suelo',
			'Con la otra mano, agarra la mancuerna',
			'Tira de la mancuerna hacia la cadera retrayendo el omóplato',
			'Baja controladamente'
		],
		tips: [
			'No gires el torso al tirar',
			'Mantén el codo cerca del cuerpo',
			'Aprieta el dorsal en la parte superior'
		]
	},
	{
		id: '29',
		name: 'Remo en Polea Baja',
		description: 'Ejercicio para desarrollar espesor en la espalda media con tensión constante gracias al cable.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Siéntate frente a la polea con los pies en las plataformas',
			'Agarra el mango con ambas manos, brazos extendidos',
			'Tira del mango hacia el abdomen manteniendo la espalda recta',
			'Aprieta los omóplatos juntos',
			'Extiende los brazos controladamente'
		],
		tips: [
			'Evita inclinarte hacia atrás',
			'Mantén el pecho elevado',
			'Concéntrate en llevar los codos hacia atrás'
		]
	},
	{
		id: '30',
		name: 'Pullover',
		description: 'Ejercicio que trabaja dorsales y pectorales, también expande la caja torácica.',
		muscleGroups: ['back', 'chest'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate perpendicular al banco, solo los hombros apoyados',
			'Sostén una mancuerna con ambas manos sobre el pecho',
			'Baja la mancuerna por detrás de la cabeza con los codos ligeramente flexionados',
			'Regresa a la posición inicial apretando los dorsales'
		],
		tips: [
			'Mantén las caderas bajas para mayor estiramiento',
			'No dobles demasiado los codos',
			'Controla el peso en todo momento'
		]
	},
	{
		id: '31',
		name: 'Remo T-Bar',
		description: 'Variación del remo que permite usar cargas pesadas para desarrollar espesor en la espalda.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Coloca un extremo de la barra en una esquina o landmine',
			'Carga el otro extremo y agarra con ambas manos o con manija',
			'Inclínate con la espalda recta',
			'Tira de la barra hacia el pecho',
			'Baja controladamente'
		],
		tips: [
			'Mantén las rodillas ligeramente flexionadas',
			'No uses impulso',
			'Aprieta los omóplatos en cada repetición'
		]
	},
	{
		id: '32',
		name: 'Encogimientos de Trapecios',
		description: 'Ejercicio de aislamiento para desarrollar los trapecios superiores.',
		muscleGroups: ['back'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Sostén una mancuerna en cada mano a los lados del cuerpo',
			'Con los brazos rectos, eleva los hombros hacia las orejas',
			'Mantén la contracción un segundo en la parte superior',
			'Baja controladamente'
		],
		tips: [
			'No gires los hombros, solo sube y baja',
			'Mantén la cabeza recta mirando al frente',
			'Usa un rango completo de movimiento'
		]
	},

	// === HOMBROS (Shoulders) ===
	{
		id: '4',
		name: 'Press Militar',
		description: 'Ejercicio fundamental para desarrollar los deltoides, especialmente la cabeza anterior y media. También trabaja los tríceps y el core.',
		muscleGroups: ['shoulders', 'triceps', 'core'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Agarra la barra a la altura de los hombros con las manos ligeramente más anchas que los hombros',
			'Con los pies a la anchura de los hombros, empuja la barra hacia arriba',
			'Extiende completamente los brazos sin bloquear los codos',
			'Baja la barra controladamente hasta los hombros'
		],
		tips: [
			'Aprieta los glúteos y el core para estabilidad',
			'No arquees excesivamente la espalda',
			'Mueve la cabeza hacia atrás al subir la barra',
			'Exhala al empujar'
		]
	},
	{
		id: '13',
		name: 'Elevaciones Laterales',
		description: 'Ejercicio de aislamiento para desarrollar la cabeza lateral del deltoides, creando la apariencia de hombros anchos.',
		muscleGroups: ['shoulders'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Sostén una mancuerna en cada mano a los lados del cuerpo',
			'Con los codos ligeramente flexionados, eleva los brazos hacia los lados',
			'Sube hasta que los brazos estén paralelos al suelo',
			'Baja controladamente'
		],
		tips: [
			'Lidera el movimiento con los codos, no con las muñecas',
			'Inclina ligeramente los pulgares hacia abajo (como vertiendo agua)',
			'No uses impulso ni balancees el cuerpo',
			'Mantén los codos ligeramente por encima de las manos'
		]
	},
	{
		id: '33',
		name: 'Press con Mancuernas Sentado',
		description: 'Variación del press militar que permite mayor rango de movimiento y trabajo unilateral.',
		muscleGroups: ['shoulders', 'triceps'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Siéntate en un banco con respaldo vertical',
			'Sostén las mancuernas a la altura de los hombros',
			'Empuja hacia arriba hasta extender los brazos',
			'Baja controladamente a la posición inicial'
		],
		tips: [
			'No choques las mancuernas en la parte superior',
			'Mantén la espalda pegada al respaldo',
			'Controla el peso en todo momento'
		]
	},
	{
		id: '34',
		name: 'Elevaciones Frontales',
		description: 'Ejercicio de aislamiento para el deltoides anterior.',
		muscleGroups: ['shoulders'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Sostén las mancuernas frente a los muslos con las palmas hacia abajo',
			'Eleva los brazos hacia adelante hasta la altura de los ojos',
			'Mantén los codos ligeramente flexionados',
			'Baja controladamente'
		],
		tips: [
			'Evita balancear el cuerpo',
			'Alterna brazos o trabaja ambos simultáneamente',
			'No subas por encima de la línea de los ojos'
		]
	},
	{
		id: '35',
		name: 'Pájaros (Elevaciones Posteriores)',
		description: 'Ejercicio para desarrollar la cabeza posterior del deltoides, a menudo olvidada.',
		muscleGroups: ['shoulders', 'back'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Inclínate hacia adelante con la espalda recta',
			'Sostén las mancuernas colgando con los brazos extendidos',
			'Eleva los brazos hacia los lados apretando los omóplatos',
			'Baja controladamente'
		],
		tips: [
			'Mantén los codos ligeramente flexionados',
			'No uses impulso del torso',
			'Concéntrate en apretar los músculos de la espalda alta'
		]
	},
	{
		id: '36',
		name: 'Remo al Mentón',
		description: 'Ejercicio compuesto que trabaja los deltoides laterales y los trapecios.',
		muscleGroups: ['shoulders', 'back'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Agarra la barra con agarre cerrado, manos separadas unos 15-20 cm',
			'Tira de la barra hacia arriba llevando los codos hacia afuera y arriba',
			'Sube hasta que la barra llegue a la altura del pecho',
			'Baja controladamente'
		],
		tips: [
			'No subas los codos por encima de los hombros si te causa molestias',
			'Mantén la barra cerca del cuerpo',
			'Puedes usar agarre más ancho para menos estrés en los hombros'
		]
	},
	{
		id: '37',
		name: 'Face Pulls',
		description: 'Excelente ejercicio para la salud del hombro y el desarrollo del deltoides posterior y rotadores externos.',
		muscleGroups: ['shoulders', 'back'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Ajusta la polea a la altura de la cara',
			'Agarra la cuerda con las palmas enfrentadas',
			'Tira hacia la cara separando las manos',
			'Rota los antebrazos hacia arriba al final del movimiento',
			'Regresa controladamente'
		],
		tips: [
			'Mantén los codos altos durante todo el movimiento',
			'Aprieta los omóplatos y el deltoides posterior',
			'Excelente como calentamiento o para prevenir lesiones'
		]
	},

	// === BRAZOS - BÍCEPS ===
	{
		id: '10',
		name: 'Curl de Bíceps con Barra',
		description: 'Ejercicio clásico para desarrollar el bíceps braquial y el braquial.',
		muscleGroups: ['biceps'],
		equipment: 'barbell',
		difficulty: 'beginner',
		instructions: [
			'Sostén la barra con agarre supino a la anchura de los hombros',
			'Mantén los codos pegados a los costados',
			'Flexiona los codos llevando la barra hacia los hombros',
			'Baja controladamente hasta extender los brazos'
		],
		tips: [
			'Evita balancear el cuerpo',
			'Mantén los codos fijos, solo se mueven los antebrazos',
			'Aprieta los bíceps en la parte superior del movimiento',
			'No dejes caer el peso'
		]
	},
	{
		id: '38',
		name: 'Curl con Mancuernas',
		description: 'Permite trabajar cada bíceps de forma independiente y con rotación de muñeca.',
		muscleGroups: ['biceps'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Sostén una mancuerna en cada mano con las palmas hacia adelante',
			'Flexiona los codos llevando las mancuernas hacia los hombros',
			'Aprieta los bíceps en la parte superior',
			'Baja controladamente'
		],
		tips: [
			'Puedes hacerlo alternando brazos o simultáneamente',
			'Puedes rotar la muñeca durante el movimiento (curl supinador)',
			'Mantén los codos fijos'
		]
	},
	{
		id: '39',
		name: 'Curl Martillo',
		description: 'Trabaja el braquiorradial y el braquial, dando más grosor al brazo.',
		muscleGroups: ['biceps', 'forearms'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Sostén las mancuernas con agarre neutro (palmas enfrentadas)',
			'Flexiona los codos llevando las mancuernas hacia los hombros',
			'Mantén las palmas enfrentadas durante todo el movimiento',
			'Baja controladamente'
		],
		tips: [
			'Excelente para desarrollar el braquiorradial',
			'Puedes usar más peso que en curl tradicional',
			'Mantén los codos pegados al cuerpo'
		]
	},
	{
		id: '40',
		name: 'Curl en Banco Inclinado',
		description: 'Proporciona un mayor estiramiento del bíceps en la posición inicial.',
		muscleGroups: ['biceps'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Siéntate en un banco inclinado a 45 grados',
			'Deja colgar los brazos hacia abajo con mancuernas',
			'Flexiona los codos llevando las mancuernas hacia los hombros',
			'Baja controladamente sintiendo el estiramiento'
		],
		tips: [
			'No balancees los brazos',
			'Usa menos peso que en curl de pie',
			'Siente el estiramiento en la posición inferior'
		]
	},
	{
		id: '41',
		name: 'Curl Concentrado',
		description: 'Ejercicio de aislamiento puro para el bíceps.',
		muscleGroups: ['biceps'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en un banco con las piernas separadas',
			'Apoya el codo en el interior del muslo',
			'Flexiona el codo llevando la mancuerna hacia el hombro',
			'Baja controladamente'
		],
		tips: [
			'Concéntrate en la contracción del bíceps',
			'No balancees el cuerpo',
			'Mantén el codo fijo en el muslo'
		]
	},
	{
		id: '42',
		name: 'Curl en Polea',
		description: 'Proporciona tensión constante durante todo el rango de movimiento.',
		muscleGroups: ['biceps'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Ajusta la polea en la posición más baja',
			'Agarra la barra o cuerda con agarre supino',
			'Flexiona los codos llevando las manos hacia los hombros',
			'Baja controladamente'
		],
		tips: [
			'La tensión constante del cable es excelente para el desarrollo muscular',
			'Puedes usar diferentes agarres',
			'Mantén los codos fijos'
		]
	},

	// === BRAZOS - TRÍCEPS ===
	{
		id: '11',
		name: 'Extensión de Tríceps en Polea',
		description: 'Ejercicio de aislamiento clásico para desarrollar los tres cabezas del tríceps.',
		muscleGroups: ['triceps'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Agarra la barra o cuerda con los codos pegados al cuerpo',
			'Extiende los codos empujando hacia abajo',
			'Aprieta los tríceps en la extensión completa',
			'Regresa controladamente a 90 grados'
		],
		tips: [
			'Mantén los codos pegados al cuerpo y fijos',
			'Solo deben moverse los antebrazos',
			'No te inclines demasiado hacia adelante',
			'Prueba diferentes agarres para variar el estímulo'
		]
	},
	{
		id: '43',
		name: 'Press Francés',
		description: 'Ejercicio compuesto para el tríceps que permite usar cargas significativas.',
		muscleGroups: ['triceps'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate en el banco con la barra sobre el pecho, brazos extendidos',
			'Flexiona los codos bajando la barra hacia la frente',
			'Mantén los codos apuntando al techo',
			'Extiende los codos volviendo a la posición inicial'
		],
		tips: [
			'Baja la barra detrás de la cabeza para mayor estiramiento',
			'Mantén los codos fijos, no los abras',
			'También conocido como skull crushers'
		]
	},
	{
		id: '44',
		name: 'Extensión de Tríceps sobre la Cabeza',
		description: 'Enfatiza la cabeza larga del tríceps con un buen estiramiento.',
		muscleGroups: ['triceps'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Sostén una mancuerna con ambas manos sobre la cabeza',
			'Flexiona los codos bajando la mancuerna detrás de la cabeza',
			'Extiende los codos volviendo a la posición inicial',
			'Mantén los codos cerca de la cabeza'
		],
		tips: [
			'Puedes hacerlo sentado o de pie',
			'Mantén el core apretado para proteger la espalda',
			'Controla el peso en todo momento'
		]
	},
	{
		id: '45',
		name: 'Patada de Tríceps',
		description: 'Ejercicio de aislamiento que trabaja el tríceps en su máxima contracción.',
		muscleGroups: ['triceps'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Inclínate hacia adelante con la espalda paralela al suelo',
			'Mantén el brazo superior paralelo al suelo, codo flexionado',
			'Extiende el codo llevando la mancuerna hacia atrás',
			'Aprieta el tríceps en la extensión completa',
			'Flexiona el codo volviendo a la posición inicial'
		],
		tips: [
			'Mantén el codo fijo, solo se mueve el antebrazo',
			'Aprieta fuerte en la extensión completa',
			'Usa un peso moderado para mantener buena forma'
		]
	},
	{
		id: '46',
		name: 'Fondos en Banco',
		description: 'Ejercicio de peso corporal para los tríceps.',
		muscleGroups: ['triceps', 'chest', 'shoulders'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en el borde de un banco con las manos a los lados',
			'Desliza las caderas hacia adelante fuera del banco',
			'Baja el cuerpo flexionando los codos',
			'Empuja hacia arriba hasta extender los brazos'
		],
		tips: [
			'Mantén las caderas cerca del banco',
			'No bajes demasiado si te molestan los hombros',
			'Para más dificultad, eleva los pies'
		]
	},

	// === PIERNAS - CUÁDRICEPS ===
	{
		id: '2',
		name: 'Sentadilla',
		description: 'El ejercicio más completo para el tren inferior. Trabaja cuádriceps, glúteos, isquiotibiales, core y espalda baja.',
		muscleGroups: ['quads', 'glutes', 'hamstrings', 'core'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Coloca la barra sobre los trapecios superiores o deltoides posteriores',
			'Los pies a la anchura de los hombros o ligeramente más anchos, puntas hacia afuera',
			'Baja las caderas hacia atrás y abajo como si te sentaras',
			'Desciende hasta que los muslos estén al menos paralelos al suelo',
			'Empuja a través de los talones para subir'
		],
		tips: [
			'Mantén el pecho elevado y la espalda recta',
			'Las rodillas deben seguir la dirección de los pies',
			'No dejes que las rodillas colapsen hacia adentro',
			'Respira profundo antes de bajar, exhala al subir'
		]
	},
	{
		id: '9',
		name: 'Prensa de Piernas',
		description: 'Alternativa a la sentadilla que permite trabajar las piernas con menos estrés en la espalda baja.',
		muscleGroups: ['quads', 'glutes'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en la máquina con la espalda bien apoyada',
			'Coloca los pies en la plataforma a la anchura de los hombros',
			'Suelta los seguros y baja la plataforma flexionando las rodillas',
			'Baja hasta que las rodillas formen 90 grados',
			'Empuja a través de los talones para extender las piernas'
		],
		tips: [
			'No bloquees completamente las rodillas en la extensión',
			'Mantén la espalda baja pegada al asiento',
			'Pies más arriba = más glúteos; más abajo = más cuádriceps'
		]
	},
	{
		id: '15',
		name: 'Zancadas',
		description: 'Ejercicio unilateral excelente para desarrollar piernas y glúteos, además de mejorar el equilibrio.',
		muscleGroups: ['quads', 'glutes', 'hamstrings'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Da un paso largo hacia adelante',
			'Baja la rodilla trasera hacia el suelo',
			'Mantén el torso erguido y el core activado',
			'Empuja con la pierna delantera para volver a la posición inicial'
		],
		tips: [
			'La rodilla delantera no debe pasar la punta del pie',
			'Mantén el peso distribuido entre ambas piernas',
			'Puedes hacerlas caminando, alternadas o en el sitio'
		]
	},
	{
		id: '47',
		name: 'Sentadilla Frontal',
		description: 'Variación que enfatiza los cuádriceps y requiere mayor movilidad.',
		muscleGroups: ['quads', 'glutes', 'core'],
		equipment: 'barbell',
		difficulty: 'advanced',
		instructions: [
			'Coloca la barra sobre los deltoides frontales, codos elevados',
			'Mantén el torso lo más vertical posible',
			'Baja en sentadilla manteniendo los codos arriba',
			'Empuja a través de los talones para subir'
		],
		tips: [
			'Requiere buena movilidad de muñecas y tobillos',
			'Usa menos peso que en sentadilla trasera',
			'El torso debe permanecer más vertical que en sentadilla normal'
		]
	},
	{
		id: '48',
		name: 'Sentadilla Búlgara',
		description: 'Ejercicio unilateral avanzado que desarrolla fuerza y equilibrio.',
		muscleGroups: ['quads', 'glutes', 'hamstrings'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Coloca el pie trasero elevado sobre un banco',
			'El pie delantero adelante, a distancia cómoda',
			'Baja flexionando la rodilla delantera',
			'La rodilla trasera baja hacia el suelo',
			'Empuja con la pierna delantera para subir'
		],
		tips: [
			'Mantén el torso erguido',
			'No dejes que la rodilla delantera colapse hacia adentro',
			'Excelente para corregir desequilibrios'
		]
	},
	{
		id: '49',
		name: 'Extensión de Cuádriceps',
		description: 'Ejercicio de aislamiento para los cuádriceps.',
		muscleGroups: ['quads'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en la máquina con la espalda bien apoyada',
			'Coloca los tobillos debajo del rodillo',
			'Extiende las piernas hasta la posición horizontal',
			'Baja controladamente'
		],
		tips: [
			'No uses impulso',
			'Aprieta los cuádriceps en la extensión completa',
			'No bajes demasiado rápido'
		]
	},
	{
		id: '50',
		name: 'Sentadilla Hack',
		description: 'Variación que permite enfocarse en los cuádriceps con soporte para la espalda.',
		muscleGroups: ['quads', 'glutes'],
		equipment: 'machine',
		difficulty: 'intermediate',
		instructions: [
			'Colócate en la máquina con la espalda contra la almohadilla',
			'Los pies en la plataforma a la anchura de los hombros',
			'Suelta los seguros y baja flexionando las rodillas',
			'Empuja para volver a la posición inicial'
		],
		tips: [
			'Pies más abajo en la plataforma = más cuádriceps',
			'Pies más arriba = más glúteos',
			'Mantén la espalda pegada a la almohadilla'
		]
	},

	// === PIERNAS - ISQUIOTIBIALES ===
	{
		id: '12',
		name: 'Curl Femoral',
		description: 'Ejercicio de aislamiento para los isquiotibiales.',
		muscleGroups: ['hamstrings'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Acuéstate boca abajo en la máquina',
			'Coloca los talones debajo del rodillo',
			'Flexiona las rodillas llevando los talones hacia los glúteos',
			'Baja controladamente'
		],
		tips: [
			'No levantes las caderas durante el movimiento',
			'Aprieta los isquiotibiales en la contracción máxima',
			'Controla el peso en la fase negativa'
		]
	},
	{
		id: '14',
		name: 'Peso Muerto Rumano',
		description: 'Variación del peso muerto que enfatiza los isquiotibiales y glúteos.',
		muscleGroups: ['hamstrings', 'glutes', 'back'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Sostén la barra con agarre prono frente a los muslos',
			'Con las rodillas ligeramente flexionadas, lleva las caderas hacia atrás',
			'Baja la barra por las piernas manteniendo la espalda recta',
			'Siente el estiramiento en los isquiotibiales',
			'Vuelve arriba extendiendo las caderas'
		],
		tips: [
			'Mantén la barra cerca de las piernas todo el tiempo',
			'No redondees la espalda',
			'El movimiento es una bisagra de cadera, no una flexión de rodillas'
		]
	},
	{
		id: '51',
		name: 'Buenos Días',
		description: 'Ejercicio de bisagra de cadera que trabaja intensamente los isquiotibiales y la espalda baja.',
		muscleGroups: ['hamstrings', 'glutes', 'back'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Coloca la barra sobre los trapecios como en una sentadilla',
			'Con las rodillas ligeramente flexionadas, inclina el torso hacia adelante',
			'Baja hasta que el torso esté casi paralelo al suelo',
			'Vuelve a la posición vertical extendiendo las caderas'
		],
		tips: [
			'Mantén la espalda completamente recta',
			'Usa un peso moderado hasta dominar la técnica',
			'Siente el estiramiento en los isquiotibiales'
		]
	},
	{
		id: '52',
		name: 'Curl Femoral Sentado',
		description: 'Variación del curl femoral que trabaja los isquiotibiales en una posición diferente.',
		muscleGroups: ['hamstrings'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en la máquina con la espalda apoyada',
			'Coloca las piernas sobre el rodillo superior y los talones bajo el inferior',
			'Flexiona las rodillas llevando los talones hacia los glúteos',
			'Regresa controladamente'
		],
		tips: [
			'Mantén la espalda pegada al respaldo',
			'Aprieta los isquiotibiales en la contracción',
			'Controla el movimiento en ambas direcciones'
		]
	},

	// === PIERNAS - GLÚTEOS ===
	{
		id: '53',
		name: 'Hip Thrust',
		description: 'El ejercicio más efectivo para el desarrollo de los glúteos.',
		muscleGroups: ['glutes', 'hamstrings'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Siéntate en el suelo con la espalda apoyada en un banco',
			'Coloca la barra sobre las caderas con una almohadilla',
			'Empuja las caderas hacia arriba hasta la extensión completa',
			'Aprieta los glúteos en la parte superior',
			'Baja controladamente'
		],
		tips: [
			'Mantén la barbilla hacia el pecho',
			'Los pies deben estar a una distancia que permita 90 grados en las rodillas arriba',
			'Aprieta fuerte los glúteos en cada repetición'
		]
	},
	{
		id: '54',
		name: 'Puente de Glúteos',
		description: 'Versión básica del hip thrust, ideal para principiantes.',
		muscleGroups: ['glutes', 'hamstrings'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Acuéstate boca arriba con las rodillas flexionadas',
			'Los pies apoyados en el suelo cerca de los glúteos',
			'Eleva las caderas hacia arriba apretando los glúteos',
			'Mantén la contracción arriba',
			'Baja controladamente'
		],
		tips: [
			'No arquees excesivamente la espalda',
			'Aprieta los glúteos al máximo arriba',
			'Puedes añadir una banda de resistencia para más dificultad'
		]
	},
	{
		id: '55',
		name: 'Patada de Glúteo',
		description: 'Ejercicio de aislamiento para los glúteos.',
		muscleGroups: ['glutes'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Colócate a cuatro patas o de pie frente a la polea',
			'Ata la tobillera al cable',
			'Lleva la pierna hacia atrás extendiendo la cadera',
			'Aprieta el glúteo en la extensión máxima',
			'Regresa controladamente'
		],
		tips: [
			'No arquees la espalda',
			'El movimiento sale de la cadera, no de la espalda',
			'Concéntrate en sentir el glúteo trabajar'
		]
	},
	{
		id: '56',
		name: 'Abducción de Cadera',
		description: 'Trabaja los glúteos medios y mejora la estabilidad de cadera.',
		muscleGroups: ['glutes'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en la máquina con las piernas juntas',
			'Separa las piernas empujando contra las almohadillas',
			'Aprieta los glúteos en la máxima apertura',
			'Regresa controladamente'
		],
		tips: [
			'Mantén la espalda recta',
			'No uses impulso',
			'Siente los glúteos laterales trabajar'
		]
	},

	// === PIERNAS - GEMELOS ===
	{
		id: '16',
		name: 'Elevaciones de Gemelos de Pie',
		description: 'Ejercicio fundamental para desarrollar los gemelos.',
		muscleGroups: ['calves'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Colócate en la máquina con los hombros bajo las almohadillas',
			'Apoya las puntas de los pies en el borde de la plataforma',
			'Baja los talones sintiendo el estiramiento',
			'Elévate sobre las puntas de los pies',
			'Aprieta los gemelos arriba'
		],
		tips: [
			'Usa un rango completo de movimiento',
			'Mantén las rodillas rectas o ligeramente flexionadas',
			'Aprieta fuerte en la parte superior'
		]
	},
	{
		id: '57',
		name: 'Elevaciones de Gemelos Sentado',
		description: 'Enfatiza el sóleo, músculo importante para la anchura del gemelo.',
		muscleGroups: ['calves'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en la máquina con las rodillas bajo la almohadilla',
			'Apoya las puntas de los pies en el borde',
			'Baja los talones hasta sentir el estiramiento',
			'Elévate sobre las puntas de los pies',
			'Aprieta los gemelos arriba'
		],
		tips: [
			'La posición sentada enfatiza el sóleo',
			'Mantén un rango completo de movimiento',
			'Controla el peso en todo momento'
		]
	},

	// === CORE / ABDOMINALES ===
	{
		id: '17',
		name: 'Plancha',
		description: 'Ejercicio isométrico fundamental para fortalecer todo el core.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Apóyate sobre los antebrazos y las puntas de los pies',
			'Mantén el cuerpo en línea recta desde la cabeza hasta los talones',
			'Activa el core apretando el ombligo hacia la columna',
			'Mantén la posición el tiempo indicado'
		],
		tips: [
			'No dejes que las caderas se hundan',
			'Mantén la cabeza en posición neutral',
			'Respira normalmente, no contengas la respiración'
		]
	},
	{
		id: '18',
		name: 'Crunch Abdominal',
		description: 'Ejercicio básico para trabajar el recto abdominal.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Acuéstate boca arriba con las rodillas flexionadas',
			'Coloca las manos detrás de la cabeza o cruzadas sobre el pecho',
			'Eleva los hombros del suelo contrayendo los abdominales',
			'Baja controladamente'
		],
		tips: [
			'No tires del cuello con las manos',
			'Concéntrate en acortar la distancia entre costillas y caderas',
			'Exhala al subir'
		]
	},
	{
		id: '19',
		name: 'Russian Twists',
		description: 'Ejercicio rotacional para los oblicuos.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Siéntate con las rodillas flexionadas, talones elevados o en el suelo',
			'Inclina el torso ligeramente hacia atrás',
			'Sostén un peso o junta las manos frente al pecho',
			'Gira el torso de lado a lado'
		],
		tips: [
			'El movimiento debe venir del core, no de los brazos',
			'Mantén el pecho elevado',
			'Para más dificultad, eleva los pies del suelo'
		]
	},
	{
		id: '20',
		name: 'Mountain Climbers',
		description: 'Ejercicio dinámico que combina trabajo de core con cardio.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Comienza en posición de plancha alta (brazos extendidos)',
			'Lleva una rodilla hacia el pecho',
			'Alterna las piernas rápidamente como si corrieras en el sitio',
			'Mantén las caderas bajas y el core activado'
		],
		tips: [
			'Mantén las caderas a la misma altura que los hombros',
			'Puedes ir más lento para enfatizar el core',
			'Más rápido = más cardio'
		]
	},
	{
		id: '21',
		name: 'Elevación de Piernas',
		description: 'Ejercicio para el recto abdominal inferior.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate boca arriba con las piernas extendidas',
			'Coloca las manos bajo los glúteos o a los lados',
			'Eleva las piernas hasta que estén perpendiculares al suelo',
			'Baja controladamente sin tocar el suelo'
		],
		tips: [
			'Mantén la espalda baja pegada al suelo',
			'Si es muy difícil, flexiona las rodillas',
			'Controla el descenso para más eficacia'
		]
	},
	{
		id: '58',
		name: 'Plancha Lateral',
		description: 'Variación que enfatiza los oblicuos y la estabilidad lateral.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate de lado apoyándote en el antebrazo',
			'Eleva las caderas formando una línea recta',
			'Mantén la posición el tiempo indicado',
			'Cambia de lado'
		],
		tips: [
			'No dejes que las caderas caigan',
			'Mantén el hombro de apoyo estable',
			'Puedes elevar la pierna superior para más dificultad'
		]
	},
	{
		id: '59',
		name: 'Ab Wheel / Rueda Abdominal',
		description: 'Ejercicio avanzado que trabaja todo el core de forma muy intensa.',
		muscleGroups: ['core'],
		equipment: 'other',
		difficulty: 'advanced',
		instructions: [
			'Arrodíllate con la rueda frente a ti',
			'Agarra los mangos y rueda hacia adelante',
			'Extiende lo más posible manteniendo el core apretado',
			'Regresa a la posición inicial usando los abdominales'
		],
		tips: [
			'Comienza con un rango corto e incrementa gradualmente',
			'No arquees la espalda baja',
			'Mantén los brazos rectos'
		]
	},
	{
		id: '60',
		name: 'Crunch en Polea Alta',
		description: 'Permite añadir resistencia progresiva al crunch tradicional.',
		muscleGroups: ['core'],
		equipment: 'cable',
		difficulty: 'intermediate',
		instructions: [
			'Arrodíllate frente a la polea alta',
			'Agarra la cuerda detrás de la cabeza',
			'Flexiona el torso llevando los codos hacia las rodillas',
			'Regresa controladamente'
		],
		tips: [
			'El movimiento debe salir del core, no de los brazos',
			'Mantén las caderas fijas',
			'Exhala al contraer'
		]
	},

	// === NUEVOS EJERCICIOS - PIERNAS ===
	{
		id: '61',
		name: 'Aducción de Cadera',
		description: 'Trabaja los aductores (músculos internos del muslo), esenciales para la estabilidad de cadera y rodilla.',
		muscleGroups: ['glutes'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en la máquina con las piernas abiertas',
			'Coloca las rodillas contra las almohadillas',
			'Junta las piernas apretando los aductores',
			'Mantén la contracción un segundo',
			'Regresa controladamente a la posición inicial'
		],
		tips: [
			'Mantén la espalda recta contra el respaldo',
			'No uses impulso, controla todo el movimiento',
			'Siente los músculos internos del muslo trabajar',
			'Complementa con la abducción para equilibrio muscular'
		]
	},
	{
		id: '62',
		name: 'Sentadilla Sumo',
		description: 'Variación con postura amplia que enfatiza los aductores y glúteos.',
		muscleGroups: ['quads', 'glutes', 'hamstrings'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Coloca los pies muy separados con las puntas hacia afuera',
			'Sostén una mancuerna o kettlebell entre las piernas',
			'Baja las caderas manteniendo la espalda recta',
			'Las rodillas deben seguir la dirección de los pies',
			'Empuja a través de los talones para subir'
		],
		tips: [
			'Mantén el pecho elevado durante todo el movimiento',
			'Los pies deben estar a 45 grados o más',
			'Excelente para trabajar los aductores además de cuádriceps'
		]
	},
	{
		id: '63',
		name: 'Sentadilla Goblet',
		description: 'Ideal para principiantes, ayuda a mantener una postura correcta.',
		muscleGroups: ['quads', 'glutes', 'core'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Sostén una mancuerna o kettlebell contra el pecho',
			'Los pies a la anchura de los hombros',
			'Baja en sentadilla manteniendo la mancuerna contra el pecho',
			'Baja hasta que los codos toquen las rodillas',
			'Empuja para volver arriba'
		],
		tips: [
			'El peso al frente ayuda a mantener el torso vertical',
			'Excelente para aprender la técnica de sentadilla',
			'Mantén los codos apuntando hacia abajo'
		]
	},
	{
		id: '64',
		name: 'Step-Up con Mancuernas',
		description: 'Ejercicio unilateral funcional que trabaja cuádriceps, glúteos y equilibrio.',
		muscleGroups: ['quads', 'glutes'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Colócate frente a un banco o cajón',
			'Sostén una mancuerna en cada mano',
			'Sube con un pie empujando a través del talón',
			'Lleva el otro pie arriba',
			'Baja con control, empezando con el pie contrario'
		],
		tips: [
			'No te impulses con la pierna de abajo',
			'Toda la fuerza debe venir de la pierna que sube',
			'La altura del banco afecta la dificultad'
		]
	},
	{
		id: '65',
		name: 'Peso Muerto con Piernas Rígidas',
		description: 'Versión que maximiza el trabajo de isquiotibiales al mantener las piernas más rectas.',
		muscleGroups: ['hamstrings', 'glutes', 'back'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Sostén la barra frente a los muslos',
			'Con las rodillas casi bloqueadas, inclínate hacia adelante',
			'Baja la barra por las piernas manteniendo la espalda recta',
			'Siente el estiramiento intenso en los isquiotibiales',
			'Vuelve arriba contrayendo glúteos e isquiotibiales'
		],
		tips: [
			'Requiere buena flexibilidad de isquiotibiales',
			'Mantén la barra muy cerca de las piernas',
			'Menos flexión de rodilla que el peso muerto rumano'
		]
	},
	{
		id: '66',
		name: 'Peso Muerto Sumo',
		description: 'Variación con postura amplia que reduce el estrés en la espalda baja.',
		muscleGroups: ['back', 'quads', 'glutes', 'hamstrings'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Coloca los pies muy separados, puntas hacia afuera',
			'Agarra la barra entre las piernas con agarre estrecho',
			'Mantén el pecho elevado y la espalda recta',
			'Levanta empujando el suelo y extendiendo las caderas',
			'Baja controladamente'
		],
		tips: [
			'El torso se mantiene más vertical que en el peso muerto convencional',
			'Excelente para personas con torso largo',
			'Los cuádriceps trabajan más que en el convencional'
		]
	},
	{
		id: '67',
		name: 'Nordic Curl',
		description: 'Ejercicio avanzado de peso corporal para isquiotibiales, muy efectivo para prevenir lesiones.',
		muscleGroups: ['hamstrings'],
		equipment: 'bodyweight',
		difficulty: 'advanced',
		instructions: [
			'Arrodíllate con los tobillos sujetos (compañero o máquina)',
			'Mantén el cuerpo recto desde las rodillas hasta la cabeza',
			'Baja controladamente hacia adelante usando los isquiotibiales',
			'Cuando pierdas el control, usa las manos para frenarte',
			'Vuelve a subir empujando con las manos si es necesario'
		],
		tips: [
			'Uno de los mejores ejercicios para isquiotibiales',
			'Excelente para prevención de lesiones en corredores',
			'Trabaja la fase excéntrica intensamente'
		]
	},
	{
		id: '68',
		name: 'Sissy Squat',
		description: 'Ejercicio avanzado que aísla los cuádriceps con gran estiramiento.',
		muscleGroups: ['quads'],
		equipment: 'bodyweight',
		difficulty: 'advanced',
		instructions: [
			'De pie, sujétate de algo para equilibrarte',
			'Inclínate hacia atrás mientras flexionas las rodillas',
			'Las caderas se mueven hacia adelante, no hacia atrás',
			'Baja hasta sentir un estiramiento intenso en los cuádriceps',
			'Sube controladamente'
		],
		tips: [
			'Excelente aislamiento de cuádriceps',
			'Requiere buena movilidad de rodilla',
			'Comienza con asistencia hasta dominar el movimiento'
		]
	},

	// === NUEVOS EJERCICIOS - HOMBROS ===
	{
		id: '69',
		name: 'Contractora Deltoides Posterior (Reverse Pec Deck)',
		description: 'Máquina específica para aislar el deltoides posterior, crucial para hombros equilibrados y salud articular.',
		muscleGroups: ['shoulders', 'back'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate mirando hacia la máquina pec deck',
			'Ajusta las asas para que estén a la altura de los hombros',
			'Agarra las asas con las palmas hacia adentro o hacia abajo',
			'Lleva los brazos hacia atrás abriendo el pecho',
			'Aprieta los deltoides posteriores y omóplatos',
			'Regresa controladamente'
		],
		tips: [
			'Mantén una ligera flexión en los codos',
			'Concéntrate en apretar los deltoides traseros',
			'No uses demasiado peso, la técnica es clave',
			'Excelente para corregir desequilibrios de hombros'
		]
	},
	{
		id: '70',
		name: 'Press Arnold',
		description: 'Variación del press de hombros creada por Arnold Schwarzenegger que trabaja las tres cabezas del deltoides.',
		muscleGroups: ['shoulders', 'triceps'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Siéntate con mancuernas frente a los hombros, palmas hacia ti',
			'Abre los codos hacia los lados mientras subes las mancuernas',
			'Rota las muñecas durante el movimiento',
			'Termina con las palmas hacia adelante arriba',
			'Baja invirtiendo el movimiento'
		],
		tips: [
			'El movimiento rotacional trabaja más fibras musculares',
			'Mantén el movimiento fluido y controlado',
			'No uses impulso del cuerpo'
		]
	},
	{
		id: '71',
		name: 'Elevaciones Laterales en Polea',
		description: 'Tensión constante durante todo el movimiento para el deltoides lateral.',
		muscleGroups: ['shoulders'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Colócate de lado a la polea baja',
			'Agarra el asa con la mano más alejada',
			'Eleva el brazo hacia el lado hasta la altura del hombro',
			'Baja controladamente'
		],
		tips: [
			'La tensión constante del cable es muy efectiva',
			'Puedes cruzar el cable por delante o por detrás',
			'Lidera con el codo, no con la mano'
		]
	},
	{
		id: '72',
		name: 'Press de Hombros en Máquina',
		description: 'Versión guiada del press de hombros, ideal para principiantes o alta intensidad.',
		muscleGroups: ['shoulders', 'triceps'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate con la espalda apoyada',
			'Ajusta el asiento para que las asas estén a la altura de los hombros',
			'Empuja hacia arriba hasta extender los brazos',
			'Baja controladamente'
		],
		tips: [
			'La máquina permite enfocarse en la contracción',
			'Excelente para series al fallo',
			'Mantén la espalda pegada al respaldo'
		]
	},
	{
		id: '73',
		name: 'Elevación Frontal con Disco',
		description: 'Variación de elevación frontal usando un disco de peso.',
		muscleGroups: ['shoulders'],
		equipment: 'other',
		difficulty: 'beginner',
		instructions: [
			'Sostén un disco con ambas manos frente a los muslos',
			'Eleva el disco hacia adelante hasta la altura de los ojos',
			'Mantén los brazos extendidos',
			'Baja controladamente'
		],
		tips: [
			'Agarra el disco por los bordes',
			'Evita balancear el cuerpo',
			'Puedes elevar en ángulo para trabajar más deltoides lateral'
		]
	},
	{
		id: '74',
		name: 'Lu Raises',
		description: 'Combinación de elevación lateral y frontal que trabaja múltiples cabezas del deltoides.',
		muscleGroups: ['shoulders'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Sostén mancuernas ligeras a los lados',
			'Eleva los brazos hacia adelante y ligeramente hacia los lados (45°)',
			'Sube hasta la altura de los hombros con los pulgares hacia arriba',
			'Baja controladamente'
		],
		tips: [
			'El ángulo de 45° trabaja deltoides anterior y lateral',
			'Usa peso ligero y alta repetición',
			'Excelente como finalizador de hombros'
		]
	},

	// === NUEVOS EJERCICIOS - PECHO ===
	{
		id: '75',
		name: 'Press en Máquina de Pecho',
		description: 'Versión guiada del press de pecho, permite enfocarse en la contracción sin preocuparse por el equilibrio.',
		muscleGroups: ['chest', 'triceps', 'shoulders'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate con la espalda apoyada',
			'Ajusta las asas a la altura del pecho medio',
			'Empuja hacia adelante hasta extender los brazos',
			'Regresa controladamente sin dejar que las pesas toquen'
		],
		tips: [
			'Excelente para principiantes o series de alta intensidad',
			'Permite ir al fallo de forma segura',
			'Mantén los omóplatos retraídos'
		]
	},
	{
		id: '76',
		name: 'Aperturas en Máquina (Pec Deck)',
		description: 'Aislamiento del pectoral con tensión constante.',
		muscleGroups: ['chest'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate con la espalda contra el respaldo',
			'Coloca los antebrazos contra las almohadillas',
			'Junta los brazos frente al pecho',
			'Aprieta el pectoral en el centro',
			'Abre controladamente'
		],
		tips: [
			'No uses demasiado peso, enfócate en la contracción',
			'Siente el estiramiento al abrir',
			'Mantén los hombros abajo'
		]
	},
	{
		id: '77',
		name: 'Press Inclinado con Mancuernas',
		description: 'Trabaja la porción superior del pecho con mayor rango de movimiento que la barra.',
		muscleGroups: ['chest', 'shoulders', 'triceps'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Ajusta el banco a 30-45 grados',
			'Acuéstate con una mancuerna en cada mano',
			'Empuja hacia arriba juntando las mancuernas',
			'Baja controladamente abriendo el pecho'
		],
		tips: [
			'Junta las mancuernas arriba para máxima contracción',
			'Mantén los codos a 45 grados del cuerpo',
			'Siente el estiramiento en la parte baja'
		]
	},
	{
		id: '78',
		name: 'Cruces en Polea Alta',
		description: 'Enfatiza la porción inferior y media del pecho.',
		muscleGroups: ['chest'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Colócate en el centro con las poleas arriba',
			'Agarra las asas y da un paso adelante',
			'Lleva las manos hacia abajo y adelante cruzándolas',
			'Aprieta el pecho en la posición final',
			'Regresa controladamente'
		],
		tips: [
			'Mantén una ligera flexión en los codos',
			'El pecho inferior se trabaja más con esta variación',
			'Cruza las manos para mayor contracción'
		]
	},
	{
		id: '79',
		name: 'Cruces en Polea Baja',
		description: 'Enfatiza la porción superior del pecho.',
		muscleGroups: ['chest'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Colócate en el centro con las poleas abajo',
			'Agarra las asas y da un paso adelante',
			'Lleva las manos hacia arriba y adelante',
			'Junta las manos a la altura de la cara',
			'Regresa controladamente'
		],
		tips: [
			'Excelente para el pecho superior',
			'El ángulo ascendente es clave',
			'Mantén tensión constante'
		]
	},
	{
		id: '80',
		name: 'Flexiones Declinadas',
		description: 'Variación de flexiones que enfatiza el pecho superior.',
		muscleGroups: ['chest', 'triceps', 'shoulders'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Coloca los pies elevados sobre un banco o step',
			'Las manos en el suelo a la anchura de los hombros',
			'Baja el pecho hacia el suelo',
			'Empuja hacia arriba'
		],
		tips: [
			'Cuanto más altos los pies, más trabaja el pecho superior',
			'Mantén el core apretado',
			'La cabeza debe bajar hacia el suelo'
		]
	},
	{
		id: '81',
		name: 'Flexiones Diamante',
		description: 'Variación que enfatiza los tríceps y la porción interna del pecho.',
		muscleGroups: ['chest', 'triceps'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Coloca las manos juntas formando un diamante con los dedos',
			'Mantén el cuerpo recto en posición de plancha',
			'Baja el pecho hacia las manos',
			'Empuja hacia arriba'
		],
		tips: [
			'Mantén los codos cerca del cuerpo',
			'Excelente ejercicio para tríceps',
			'Si es muy difícil, hazlo de rodillas'
		]
	},

	// === NUEVOS EJERCICIOS - ESPALDA ===
	{
		id: '82',
		name: 'Remo en Máquina',
		description: 'Versión guiada del remo que permite enfocarse en la contracción.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate con el pecho contra la almohadilla',
			'Agarra las asas con los brazos extendidos',
			'Tira hacia atrás retrayendo los omóplatos',
			'Aprieta la espalda en la contracción',
			'Extiende controladamente'
		],
		tips: [
			'Mantén el pecho contra el apoyo',
			'Concéntrate en llevar los codos hacia atrás',
			'No uses impulso'
		]
	},
	{
		id: '83',
		name: 'Jalón Agarre Cerrado',
		description: 'Variación que enfatiza la espalda baja y los bíceps.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Usa un accesorio de agarre cerrado en la polea alta',
			'Siéntate y agarra con las palmas enfrentadas',
			'Tira hacia el pecho sacando pecho',
			'Aprieta los dorsales abajo',
			'Extiende controladamente'
		],
		tips: [
			'El agarre cerrado permite mayor rango de movimiento',
			'Excelente para el espesor de la espalda',
			'Mantén el pecho elevado'
		]
	},
	{
		id: '84',
		name: 'Jalón Agarre Supino',
		description: 'Variación que involucra más los bíceps.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Agarra la barra con las palmas hacia ti (supino)',
			'Las manos a la anchura de los hombros',
			'Tira de la barra hacia el pecho',
			'Aprieta los dorsales y bíceps',
			'Extiende controladamente'
		],
		tips: [
			'Los bíceps trabajan más que con agarre prono',
			'Mantén los codos apuntando hacia abajo',
			'No te inclines demasiado hacia atrás'
		]
	},
	{
		id: '85',
		name: 'Remo Pendlay',
		description: 'Remo explosivo desde el suelo que desarrolla potencia y fuerza.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'barbell',
		difficulty: 'advanced',
		instructions: [
			'Inclínate con el torso paralelo al suelo',
			'La barra comienza en el suelo en cada rep',
			'Tira explosivamente hacia el abdomen',
			'Baja la barra hasta el suelo',
			'Pausa brevemente antes de la siguiente rep'
		],
		tips: [
			'El torso debe permanecer paralelo al suelo',
			'Permite usar más peso que el remo tradicional',
			'Excelente para desarrollar potencia'
		]
	},
	{
		id: '86',
		name: 'Remo Meadows',
		description: 'Variación unilateral del remo con barra que permite gran estiramiento.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Coloca un extremo de la barra en una esquina o landmine',
			'Colócate perpendicular a la barra',
			'Agarra el extremo de la barra con una mano',
			'Tira hacia la cadera retrayendo el omóplato',
			'Baja sintiendo el estiramiento'
		],
		tips: [
			'El ángulo permite un estiramiento único del dorsal',
			'Puedes usar más peso que en remo con mancuerna',
			'Mantén el codo cerca del cuerpo'
		]
	},
	{
		id: '87',
		name: 'Pulldown Brazos Rectos',
		description: 'Aislamiento del dorsal sin involucrar los bíceps.',
		muscleGroups: ['back'],
		equipment: 'cable',
		difficulty: 'intermediate',
		instructions: [
			'De pie frente a la polea alta',
			'Agarra la barra con los brazos extendidos',
			'Lleva la barra hacia los muslos manteniendo los brazos rectos',
			'Aprieta los dorsales abajo',
			'Regresa controladamente'
		],
		tips: [
			'Mantén una ligera flexión en los codos',
			'Excelente para la conexión mente-músculo',
			'Usa peso moderado'
		]
	},
	{
		id: '88',
		name: 'Hiperextensiones',
		description: 'Ejercicio para fortalecer la espalda baja, glúteos e isquiotibiales.',
		muscleGroups: ['back', 'glutes', 'hamstrings'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Colócate en el banco de hiperextensiones',
			'Cruza los brazos sobre el pecho',
			'Baja el torso hacia el suelo',
			'Sube hasta que el cuerpo esté en línea recta',
			'Aprieta los glúteos arriba'
		],
		tips: [
			'No hiperextiendas la espalda más allá de la línea recta',
			'Puedes sostener un disco para añadir resistencia',
			'Excelente para la salud de la espalda baja'
		]
	},
	{
		id: '89',
		name: 'Remo Invertido',
		description: 'Remo de peso corporal, excelente para principiantes o como finalizador.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Colócate debajo de una barra a la altura de la cadera',
			'Agarra la barra con agarre prono',
			'Cuelga con el cuerpo recto, talones en el suelo',
			'Tira del pecho hacia la barra',
			'Baja controladamente'
		],
		tips: [
			'Cuanto más horizontal el cuerpo, más difícil',
			'Excelente progresión hacia dominadas',
			'Mantén el cuerpo recto como una plancha'
		]
	},

	// === NUEVOS EJERCICIOS - BRAZOS ===
	{
		id: '90',
		name: 'Curl Predicador',
		description: 'Aislamiento del bíceps que elimina el impulso y enfatiza la cabeza corta.',
		muscleGroups: ['biceps'],
		equipment: 'barbell',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en el banco predicador',
			'Apoya los brazos sobre la almohadilla',
			'Agarra la barra con agarre supino',
			'Flexiona los codos llevando la barra hacia los hombros',
			'Baja controladamente hasta casi extender'
		],
		tips: [
			'No extiendas completamente para proteger los codos',
			'Enfatiza la fase negativa',
			'Puedes usar barra EZ para menos estrés en las muñecas'
		]
	},
	{
		id: '91',
		name: 'Curl Spider',
		description: 'Similar al predicador pero con el pecho apoyado, máximo aislamiento.',
		muscleGroups: ['biceps'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Inclina el banco predicador y apoya el pecho en la parte alta',
			'Deja colgar los brazos con mancuernas',
			'Flexiona los codos llevando las mancuernas hacia los hombros',
			'Baja controladamente'
		],
		tips: [
			'El ángulo máximo aislamiento del bíceps',
			'Usa menos peso que en curl tradicional',
			'Excelente para la contracción máxima'
		]
	},
	{
		id: '92',
		name: 'Curl 21s',
		description: 'Técnica de intensidad que trabaja el bíceps en tres rangos de movimiento.',
		muscleGroups: ['biceps'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Haz 7 repeticiones desde abajo hasta la mitad',
			'Luego 7 repeticiones desde la mitad hasta arriba',
			'Finalmente 7 repeticiones completas',
			'Todo sin descanso'
		],
		tips: [
			'Usa menos peso del habitual',
			'Excelente para aumentar el tiempo bajo tensión',
			'La sensación de quemazón será intensa'
		]
	},
	{
		id: '93',
		name: 'Curl Zottman',
		description: 'Trabaja bíceps en la subida y antebrazos en la bajada.',
		muscleGroups: ['biceps', 'forearms'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Haz un curl normal con las palmas hacia arriba',
			'En la parte superior, gira las muñecas (palmas hacia abajo)',
			'Baja con agarre prono',
			'Gira de nuevo abajo para la siguiente rep'
		],
		tips: [
			'Excelente para trabajar bíceps y antebrazos',
			'La fase negativa es clave para los antebrazos',
			'Usa peso moderado'
		]
	},
	{
		id: '94',
		name: 'Press Francés con Mancuernas',
		description: 'Variación del press francés que permite trabajo unilateral.',
		muscleGroups: ['triceps'],
		equipment: 'dumbbell',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate con una mancuerna en cada mano',
			'Extiende los brazos sobre el pecho',
			'Flexiona los codos bajando las mancuernas a los lados de la cabeza',
			'Extiende volviendo a la posición inicial'
		],
		tips: [
			'Puedes bajar las mancuernas por fuera de la cabeza',
			'Mantén los codos fijos',
			'Permite corregir desequilibrios'
		]
	},
	{
		id: '95',
		name: 'Extensión de Tríceps en Polea con Cuerda',
		description: 'Variación con cuerda que permite separar las manos para mayor contracción.',
		muscleGroups: ['triceps'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Agarra la cuerda con ambas manos',
			'Mantén los codos pegados al cuerpo',
			'Extiende los codos y separa las manos al final',
			'Aprieta los tríceps en la extensión',
			'Regresa controladamente'
		],
		tips: [
			'Separa las manos al final para máxima contracción',
			'Mantén los codos completamente fijos',
			'Excelente para sentir la cabeza lateral del tríceps'
		]
	},
	{
		id: '96',
		name: 'Press Cerrado',
		description: 'Press de banca con agarre cerrado que enfatiza los tríceps.',
		muscleGroups: ['triceps', 'chest', 'shoulders'],
		equipment: 'barbell',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate en el banco como para press de banca',
			'Agarra la barra con las manos a la anchura de los hombros o menos',
			'Baja la barra hacia el pecho bajo',
			'Empuja hacia arriba manteniendo los codos cerca del cuerpo'
		],
		tips: [
			'No uses agarre demasiado cerrado para proteger las muñecas',
			'Permite usar más peso que otros ejercicios de tríceps',
			'Mantén los codos apuntando hacia adelante'
		]
	},
	{
		id: '97',
		name: 'JM Press',
		description: 'Híbrido entre press cerrado y press francés para máximo trabajo de tríceps.',
		muscleGroups: ['triceps'],
		equipment: 'barbell',
		difficulty: 'advanced',
		instructions: [
			'Acuéstate como para press cerrado',
			'Baja la barra hacia la barbilla/cuello',
			'Los codos se mueven hacia abajo y adelante',
			'Empuja hacia arriba y atrás',
			'El movimiento es diagonal'
		],
		tips: [
			'Combina los beneficios del press cerrado y press francés',
			'Usa peso moderado hasta dominar la técnica',
			'Excelente para triceps'
		]
	},

	// === NUEVOS EJERCICIOS - ANTEBRAZOS ===
	{
		id: '98',
		name: 'Curl de Muñeca',
		description: 'Ejercicio de aislamiento para los flexores del antebrazo.',
		muscleGroups: ['forearms'],
		equipment: 'barbell',
		difficulty: 'beginner',
		instructions: [
			'Siéntate con los antebrazos apoyados en los muslos',
			'Las muñecas cuelgan por fuera de las rodillas',
			'Agarra la barra con las palmas hacia arriba',
			'Flexiona las muñecas llevando la barra hacia arriba',
			'Baja controladamente'
		],
		tips: [
			'El rango de movimiento es pequeño pero efectivo',
			'Puedes dejar que la barra ruede a los dedos para más rango',
			'Usa un peso que permita buena técnica'
		]
	},
	{
		id: '99',
		name: 'Curl de Muñeca Inverso',
		description: 'Trabaja los extensores del antebrazo.',
		muscleGroups: ['forearms'],
		equipment: 'barbell',
		difficulty: 'beginner',
		instructions: [
			'Siéntate con los antebrazos apoyados, muñecas colgando',
			'Agarra la barra con las palmas hacia abajo',
			'Extiende las muñecas elevando el dorso de la mano',
			'Baja controladamente'
		],
		tips: [
			'Usa menos peso que en curl de muñeca normal',
			'Importante para equilibrio muscular del antebrazo',
			'Previene lesiones como codo de tenista'
		]
	},
	{
		id: '100',
		name: 'Farmer Walk',
		description: 'Ejercicio de acarreo que fortalece el agarre, core y todo el cuerpo.',
		muscleGroups: ['forearms', 'core', 'back'],
		equipment: 'dumbbell',
		difficulty: 'beginner',
		instructions: [
			'Sostén una mancuerna pesada en cada mano',
			'Mantén el pecho elevado y los hombros hacia atrás',
			'Camina con pasos cortos y controlados',
			'Mantén el core apretado'
		],
		tips: [
			'Excelente para fuerza de agarre',
			'También trabaja la estabilidad del core',
			'Usa el peso más pesado que puedas cargar con buena postura'
		]
	},
	{
		id: '101',
		name: 'Dead Hang',
		description: 'Colgarse de una barra para fortalecer el agarre y descomprimir la columna.',
		muscleGroups: ['forearms', 'back'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Cuélgate de una barra con los brazos completamente extendidos',
			'Relaja los hombros',
			'Mantén la posición el tiempo indicado',
			'Baja controladamente'
		],
		tips: [
			'Excelente para la salud de la columna',
			'Progresa aumentando el tiempo',
			'Puedes usar agarre prono o supino'
		]
	},

	// === NUEVOS EJERCICIOS - CORE AVANZADOS ===
	{
		id: '102',
		name: 'Dragon Flag',
		description: 'Ejercicio extremadamente avanzado para el core popularizado por Bruce Lee.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'advanced',
		instructions: [
			'Acuéstate en un banco y agarra los bordes detrás de la cabeza',
			'Eleva todo el cuerpo recto, apoyándote solo en los hombros',
			'Baja el cuerpo recto hacia el banco sin tocarlo',
			'Mantén el cuerpo rígido como una bandera',
			'Vuelve a subir'
		],
		tips: [
			'Comienza con la versión con rodillas flexionadas',
			'Requiere fuerza extrema de core',
			'No intentes si no dominas ejercicios básicos'
		]
	},
	{
		id: '103',
		name: 'Hollow Body Hold',
		description: 'Posición isométrica fundamental de gimnasia para el core.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate boca arriba',
			'Eleva ligeramente los hombros y piernas del suelo',
			'Los brazos extendidos junto a las orejas',
			'La espalda baja debe permanecer pegada al suelo',
			'Mantén la posición'
		],
		tips: [
			'La clave es mantener la espalda baja en el suelo',
			'Si es muy difícil, flexiona las rodillas',
			'Fundamental para gimnasia y calistenia'
		]
	},
	{
		id: '104',
		name: 'L-Sit',
		description: 'Posición isométrica que trabaja core, flexores de cadera y tríceps.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'advanced',
		instructions: [
			'Siéntate en el suelo con las piernas extendidas',
			'Coloca las manos a los lados de las caderas',
			'Empuja el suelo elevando todo el cuerpo',
			'Mantén las piernas paralelas al suelo',
			'Mantén la posición'
		],
		tips: [
			'Comienza con las rodillas flexionadas',
			'Requiere buena flexibilidad de isquiotibiales',
			'Puedes usar parallettes para más rango'
		]
	},
	{
		id: '105',
		name: 'Pallof Press',
		description: 'Ejercicio anti-rotación excelente para la estabilidad del core.',
		muscleGroups: ['core'],
		equipment: 'cable',
		difficulty: 'beginner',
		instructions: [
			'Colócate de lado a la polea a la altura del pecho',
			'Sostén el asa contra el pecho',
			'Extiende los brazos frente a ti',
			'Resiste la rotación del cable',
			'Regresa las manos al pecho'
		],
		tips: [
			'Excelente para la estabilidad rotacional',
			'No dejes que el cable te gire',
			'Fundamental para atletas y salud de espalda'
		]
	},
	{
		id: '106',
		name: 'Woodchop',
		description: 'Ejercicio rotacional que simula movimientos funcionales.',
		muscleGroups: ['core'],
		equipment: 'cable',
		difficulty: 'intermediate',
		instructions: [
			'Coloca la polea arriba',
			'Agarra el asa con ambas manos',
			'Tira diagonalmente hacia abajo y al lado opuesto',
			'Gira el torso y las caderas',
			'Regresa controladamente'
		],
		tips: [
			'El movimiento viene de las caderas, no solo los brazos',
			'También se puede hacer de abajo hacia arriba',
			'Excelente para deportes de rotación'
		]
	},
	{
		id: '107',
		name: 'Hanging Leg Raise',
		description: 'Ejercicio avanzado para el core inferior colgando de una barra.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Cuélgate de una barra con los brazos extendidos',
			'Eleva las piernas rectas hasta la horizontal o más',
			'Baja controladamente',
			'Evita el balanceo'
		],
		tips: [
			'Si es muy difícil, eleva las rodillas en lugar de piernas rectas',
			'Evita el impulso',
			'Aprieta los abdominales durante todo el movimiento'
		]
	},
	{
		id: '108',
		name: 'Dead Bug',
		description: 'Ejercicio de estabilización del core excelente para principiantes y rehabilitación.',
		muscleGroups: ['core'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Acuéstate boca arriba con brazos hacia el techo',
			'Rodillas flexionadas a 90 grados',
			'Extiende un brazo y la pierna opuesta',
			'Mantén la espalda baja pegada al suelo',
			'Regresa y alterna'
		],
		tips: [
			'La espalda baja nunca debe despegarse del suelo',
			'Movimiento lento y controlado',
			'Excelente para dolor de espalda'
		]
	},
	{
		id: '109',
		name: 'Bird Dog',
		description: 'Ejercicio de estabilización que mejora el equilibrio y la coordinación.',
		muscleGroups: ['core', 'glutes'],
		equipment: 'bodyweight',
		difficulty: 'beginner',
		instructions: [
			'Colócate a cuatro patas',
			'Extiende un brazo hacia adelante y la pierna opuesta hacia atrás',
			'Mantén la posición un segundo',
			'Regresa y alterna'
		],
		tips: [
			'Mantén las caderas niveladas',
			'No arquees la espalda',
			'Excelente para la salud de la espalda'
		]
	},

	// === EJERCICIOS ADICIONALES VARIADOS ===
	{
		id: '110',
		name: 'Pull-Up Neutro',
		description: 'Dominada con agarre neutro (palmas enfrentadas), menos estrés en los hombros.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'bodyweight',
		difficulty: 'intermediate',
		instructions: [
			'Agarra las barras paralelas con las palmas enfrentadas',
			'Cuélgate con los brazos extendidos',
			'Tira del cuerpo hacia arriba',
			'Baja controladamente'
		],
		tips: [
			'Más cómodo para los hombros que las dominadas normales',
			'Trabaja más el braquial',
			'Excelente variación intermedia'
		]
	},
	{
		id: '111',
		name: 'Dip Asistido en Máquina',
		description: 'Versión asistida de los fondos para principiantes.',
		muscleGroups: ['chest', 'triceps', 'shoulders'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Arrodíllate o párate en la plataforma de asistencia',
			'Agarra las barras y baja el cuerpo',
			'Empuja hacia arriba hasta extender los brazos',
			'La máquina proporciona asistencia ajustable'
		],
		tips: [
			'Reduce la asistencia progresivamente',
			'Excelente para progresar hacia fondos libres',
			'Mantén la misma forma que en fondos normales'
		]
	},
	{
		id: '112',
		name: 'Pull-Up Asistido en Máquina',
		description: 'Versión asistida de las dominadas para principiantes.',
		muscleGroups: ['back', 'biceps'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Arrodíllate en la plataforma de asistencia',
			'Agarra la barra con el agarre deseado',
			'Tira del cuerpo hacia arriba',
			'Baja controladamente'
		],
		tips: [
			'Reduce la asistencia semana a semana',
			'Mantén la técnica correcta',
			'Progresión ideal hacia dominadas libres'
		]
	},
	{
		id: '113',
		name: 'Sentadilla en Máquina Smith',
		description: 'Sentadilla guiada que permite enfocarse en el movimiento.',
		muscleGroups: ['quads', 'glutes'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Colócate bajo la barra de la máquina Smith',
			'Los pies pueden estar más adelantados que en sentadilla libre',
			'Desbloquea la barra y baja en sentadilla',
			'Empuja para volver arriba'
		],
		tips: [
			'Pies más adelante = más énfasis en glúteos',
			'No sustituye completamente la sentadilla libre',
			'Útil para alta intensidad y series al fallo'
		]
	},
	{
		id: '114',
		name: 'Press de Hombros en Smith',
		description: 'Press militar guiado en máquina Smith.',
		muscleGroups: ['shoulders', 'triceps'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate bajo la barra de la Smith',
			'Agarra la barra a la anchura de los hombros',
			'Desbloquea y baja hacia los hombros',
			'Empuja hacia arriba'
		],
		tips: [
			'Permite enfocarse en el movimiento',
			'Útil para series pesadas',
			'No reemplaza completamente el press libre'
		]
	},
	{
		id: '115',
		name: 'Hip Thrust en Máquina',
		description: 'Versión en máquina del hip thrust para mayor comodidad.',
		muscleGroups: ['glutes', 'hamstrings'],
		equipment: 'machine',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en la máquina con los hombros contra el respaldo',
			'Los pies apoyados en la plataforma',
			'Empuja las caderas hacia arriba',
			'Aprieta los glúteos arriba',
			'Baja controladamente'
		],
		tips: [
			'Más cómodo que con barra',
			'Permite cargas más pesadas de forma segura',
			'Mantén la barbilla hacia el pecho'
		]
	},
	{
		id: '116',
		name: 'Curl Femoral con Pelota Suiza',
		description: 'Variación con pelota que trabaja estabilidad además de los isquiotibiales.',
		muscleGroups: ['hamstrings', 'glutes', 'core'],
		equipment: 'other',
		difficulty: 'intermediate',
		instructions: [
			'Acuéstate boca arriba con los talones sobre una pelota suiza',
			'Eleva las caderas del suelo',
			'Rueda la pelota hacia ti flexionando las rodillas',
			'Extiende las piernas rodando la pelota hacia afuera'
		],
		tips: [
			'Mantén las caderas elevadas durante todo el movimiento',
			'La inestabilidad de la pelota aumenta el trabajo del core',
			'Versión de una pierna para más dificultad'
		]
	},
	{
		id: '117',
		name: 'Sentadilla Pistol',
		description: 'Sentadilla a una pierna, ejercicio avanzado de peso corporal.',
		muscleGroups: ['quads', 'glutes', 'core'],
		equipment: 'bodyweight',
		difficulty: 'advanced',
		instructions: [
			'De pie sobre una pierna, extiende la otra hacia adelante',
			'Baja en sentadilla sobre la pierna de apoyo',
			'La pierna extendida permanece paralela al suelo',
			'Baja hasta abajo y sube sin tocar el suelo'
		],
		tips: [
			'Requiere fuerza, equilibrio y flexibilidad',
			'Comienza asistido o con rango parcial',
			'Los brazos hacia adelante ayudan al equilibrio'
		]
	},
	{
		id: '118',
		name: 'Box Jump',
		description: 'Salto pliométrico para desarrollar potencia en las piernas.',
		muscleGroups: ['quads', 'glutes', 'calves'],
		equipment: 'other',
		difficulty: 'intermediate',
		instructions: [
			'Colócate frente a un cajón o plataforma',
			'Baja ligeramente en media sentadilla',
			'Salta explosivamente sobre el cajón',
			'Aterriza suavemente con las rodillas flexionadas',
			'Baja con cuidado'
		],
		tips: [
			'Comienza con alturas bajas',
			'El aterrizaje debe ser suave y controlado',
			'No te quedes en el borde del cajón'
		]
	},
	{
		id: '119',
		name: 'Bulgarian Split Squat con Elevación',
		description: 'Variación de la sentadilla búlgara con elevación del pie delantero.',
		muscleGroups: ['quads', 'glutes', 'hamstrings'],
		equipment: 'dumbbell',
		difficulty: 'advanced',
		instructions: [
			'Pie trasero en un banco, pie delantero también elevado',
			'Sostén mancuernas a los lados',
			'Baja flexionando la rodilla delantera',
			'Mayor rango de movimiento que la versión normal',
			'Empuja para volver arriba'
		],
		tips: [
			'Mayor estiramiento y rango de movimiento',
			'Muy desafiante para el equilibrio',
			'Domina la versión normal primero'
		]
	},
	{
		id: '120',
		name: 'Curl de Bíceps en Banco Scott',
		description: 'Aislamiento máximo del bíceps con el banco predicador original.',
		muscleGroups: ['biceps'],
		equipment: 'barbell',
		difficulty: 'beginner',
		instructions: [
			'Siéntate en el banco Scott con los brazos sobre la almohadilla',
			'Agarra la barra o mancuernas',
			'Flexiona los codos llevando el peso hacia los hombros',
			'Baja controladamente'
		],
		tips: [
			'El diseño del banco elimina todo impulso',
			'No extiendas completamente para proteger los codos',
			'Excelente para desarrollar el pico del bíceps'
		]
	}
];

// Función para obtener un ejercicio por ID
export function getExerciseById(id: string): Exercise | undefined {
	return exercises.find(ex => ex.id === id);
}

// Función para filtrar ejercicios
export function filterExercises(
	searchQuery: string = '',
	muscleGroup: MuscleGroup | 'all' = 'all'
): Exercise[] {
	return exercises.filter(ex => {
		const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
		const matchesMuscle = muscleGroup === 'all' || ex.muscleGroups.includes(muscleGroup);
		return matchesSearch && matchesMuscle;
	});
}

// Labels en español
export const muscleGroupLabels: Record<MuscleGroup | 'all', string> = {
	all: 'Todos',
	chest: 'Pecho',
	back: 'Espalda',
	shoulders: 'Hombros',
	biceps: 'Bíceps',
	triceps: 'Tríceps',
	quads: 'Cuádriceps',
	hamstrings: 'Femorales',
	glutes: 'Glúteos',
	calves: 'Gemelos',
	core: 'Core',
	forearms: 'Antebrazos'
};

export const difficultyLabels: Record<string, string> = {
	beginner: 'Principiante',
	intermediate: 'Intermedio',
	advanced: 'Avanzado'
};

export const equipmentLabels: Record<Equipment, string> = {
	barbell: 'Barra',
	dumbbell: 'Mancuerna',
	cable: 'Polea',
	machine: 'Máquina',
	bodyweight: 'Peso corporal',
	kettlebell: 'Kettlebell',
	bands: 'Bandas',
	other: 'Otro'
};
