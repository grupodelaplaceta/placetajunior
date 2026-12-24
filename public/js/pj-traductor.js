/* Placeta Junior · Traducción de la interfaz (ca, eu, en) por coincidencia exacta de textos.
   Solo cambia frases que están en este diccionario: los nombres y contenidos de cada centro no se tocan.
   «#» representa un número. Los documentos legales no se traducen automáticamente. */
(function () {
  'use strict';
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  var idi = String(new URLSearchParams(location.search).get('lang') || leer('junior_acc_web').idioma || leer('pj2').l || 'es').toLowerCase();
  if (idi === 'val') idi = 'ca';
  var col = { ca: 1, eu: 2, en: 3 }[idi];
  if (!col) return;
  var D = `
Un momento…|Un moment…|Une bat…|One moment…
Comprobando tu sesión|Comprovant la sessió|Saioa egiaztatzen|Checking your session
Buscando tu centro|Buscant el teu centre|Zure ikastetxea bilatzen|Finding your school
Abriendo tu panel|Obrint el teu panell|Zure panela irekitzen|Opening your dashboard
Preparando el panel|Preparant el panell|Panela prestatzen|Preparing the dashboard
Está tardando más de lo normal. No cierres la página.|Està tardant més del normal. No tanques la pàgina.|Ohi baino gehiago ari da. Ez itxi orria.|This is taking longer than usual. Keep this page open.
Reintentar|Torna-ho a provar|Saiatu berriro|Try again
Entrar a mi centro|Entrar al meu centre|Sartu nire ikastetxera|Sign in to my school
Usa la cuenta de Google de tu centro. Irás directamente a tu panel.|Usa el compte de Google del centre. Aniràs directament al panell.|Erabili ikastetxeko Google kontua. Zuzenean panelera joango zara.|Use your school Google account. You will go straight to your dashboard.
¿Tu centro aún no está?|El teu centre encara no hi és?|Zure ikastetxea ez dago oraindik?|Is your school not here yet?
Solicitar el alta|Sol·licita l'alta|Eskatu alta|Request registration
Usar otra cuenta|Usa un altre compte|Erabili beste kontu bat|Use another account
Inicio|Inici|Hasiera|Home
Alumnado|Alumnat|Ikasleak|Students
Equipos|Equips|Gailuak|Devices
Actualizar|Actualitza|Eguneratu|Update
Progreso|Progrés|Aurrerapena|Progress
Normativa|Normativa|Araudia|Regulations
Ajustes|Ajustos|Ezarpenak|Settings
Accesos|Accessos|Sarbideak|Access
Código de vinculación|Codi de vinculació|Lotura-kodea|Linking code
Copiar|Copia|Kopiatu|Copy
Copiado|Copiat|Kopiatuta|Copied
Equipos vinculados|Equips vinculats|Lotutako gailuak|Linked devices
# activos esta semana|# actius aquesta setmana|# aktibo aste honetan|# active this week
# cuentas activas|# comptes actius|# kontu aktibo|# active accounts
Actividades completadas|Activitats completades|Osatutako jarduerak|Completed activities
# perfiles con progreso|# perfils amb progrés|# profil aurrerapenarekin|# profiles with progress
Envío de progreso desactivado|Enviament de progrés desactivat|Aurrerapena bidaltzea desgaituta|Progress sharing is off
Aciertos|Encerts|Asmatzeak|Correct
Fallos|Errors|Hutsak|Mistakes
aciertos|encerts|asmatze|correct
fallos|errors|huts|mistakes
Primeros pasos|Primers passos|Lehen urratsak|First steps
Todo preparado|Tot preparat|Dena prest|All set
Vincula el primer equipo|Vincula el primer equip|Lotu lehen gailua|Link the first device
Crea las cuentas del alumnado|Crea els comptes de l'alumnat|Sortu ikasleen kontuak|Create student accounts
Revisa qué datos se guardan|Revisa quines dades es guarden|Berrikusi zer datu gordetzen diren|Review which data is stored
Últimos contactos|Últims contactes|Azken konexioak|Latest check-ins
Todavía no hay equipos.|Encara no hi ha equips.|Oraindik ez dago gailurik.|No devices yet.
Nombre o alias|Nom o àlies|Izena edo ezizena|Name or alias
Grupo (opcional)|Grup (opcional)|Taldea (aukerakoa)|Group (optional)
Dibujo|Dibuix|Marrazkia|Picture
PIN (opcional)|PIN (opcional)|PINa (aukerakoa)|PIN (optional)
Cambiar PIN (vacío = conservar)|Canvia el PIN (buit = conservar)|Aldatu PINa (hutsik = mantendu)|Change PIN (empty = keep)
Añadir alumnado|Afegeix alumnat|Gehitu ikasleak|Add students
¿Cuántas cuentas?|Quants comptes?|Zenbat kontu?|How many accounts?
Nombres o alias, uno por línea (máximo 40)|Noms o àlies, un per línia (màxim 40)|Izenak edo ezizenak, bat lerroko (gehienez 40)|Names or aliases, one per line (max 40)
Guarda solo lo imprescindible: sin apellidos, correos ni documentos.|Guarda només l'imprescindible: sense cognoms, correus ni documents.|Gorde ezinbestekoa soilik: abizenik, posta-helbiderik eta agiririk gabe.|Store only the essentials: no surnames, emails or ID documents.
Crear cuentas|Crea els comptes|Sortu kontuak|Create accounts
Cancelar|Cancel·la|Utzi|Cancel
Guardar|Guarda|Gorde|Save
Cuenta activa en los equipos|Compte actiu als equips|Kontua aktibo gailuetan|Account active on devices
Quitar el PIN|Lleva el PIN|Kendu PINa|Remove PIN
Ver actividades|Veure activitats|Ikusi jarduerak|View activities
Eliminar cuenta y progreso|Elimina el compte i el progrés|Ezabatu kontua eta aurrerapena|Delete account and progress
¿Eliminar esta cuenta y su progreso? No se puede deshacer.|Vols eliminar aquest compte i el progrés? No es pot desfer.|Kontu hau eta aurrerapena ezabatu? Ezin da desegin.|Delete this account and its progress? This cannot be undone.
Sin grupo|Sense grup|Talderik gabe|No group
Sin progreso|Sense progrés|Aurrerapenik ez|No progress
Ver más|Veure'n més|Ikusi gehiago|Show more
Ninguna cuenta coincide con la búsqueda.|Cap compte coincideix amb la cerca.|Ez dago bilaketarekin bat datorren konturik.|No account matches your search.
Buscar|Busca|Bilatu|Search
Todos los grupos|Tots els grups|Talde guztiak|All groups
Las cuentas se crean aquí y los equipos vinculados las descargan solos.|Els comptes es creen aquí i els equips vinculats els baixen sols.|Kontuak hemen sortzen dira eta lotutako gailuek berez deskargatzen dituzte.|Accounts are created here and linked devices download them automatically.
＋ Añadir|＋ Afegeix|＋ Gehitu|＋ Add
El progreso no se envía al centro.|El progrés no s'envia al centre.|Aurrerapena ez da ikastetxera bidaltzen.|Progress is not sent to the school.
Cambiar en Ajustes|Canvia-ho en Ajustos|Aldatu Ezarpenetan|Change in Settings
Descargar CSV|Baixa CSV|Deskargatu CSVa|Download CSV
Aún no hay cuentas. Crea las de tu primera clase.|Encara no hi ha comptes. Crea els de la primera classe.|Oraindik ez dago konturik. Sortu lehen gelakoak.|No accounts yet. Create them for your first class.
Conectado|Connectat|Konektatuta|Connected
Desvinculado|Desvinculat|Deslotuta|Unlinked
Desvincular|Desvincula|Deslotu|Unlink
Versión #|Versió #|# bertsioa|Version #
Versión no informada|Versió no informada|Bertsio ezezaguna|Version not reported
Sin actividad registrada|Sense activitat registrada|Jarduerarik ez|No activity recorded
Aún no hay equipos vinculados. Escribe el código del centro en cada equipo.|Encara no hi ha equips vinculats. Escriu el codi del centre a cada equip.|Oraindik ez dago gailu loturik. Idatzi ikastetxeko kodea gailu bakoitzean.|No linked devices yet. Enter the school code on each device.
Escribe el código del centro en cada equipo para vincularlo.|Escriu el codi del centre a cada equip per vincular-lo.|Idatzi ikastetxeko kodea gailu bakoitzean lotzeko.|Enter the school code on each device to link it.
Esperando a que se conecte|Esperant que es connecte|Konektatu zain|Waiting for it to connect
Aviso recibido|Avís rebut|Abisua jasota|Notice received
Descargando|Baixant|Deskargatzen|Downloading
Instalando|Instal·lant|Instalatzen|Installing
Actualizado|Actualitzat|Eguneratuta|Updated
Ya estaba al día|Ja estava al dia|Eguneratuta zegoen|Already up to date
Ha fallado|Ha fallat|Huts egin du|Failed
Sin aviso pendiente|Sense avís pendent|Ez dago abisurik|No pending notice
Actualizaciones|Actualitzacions|Eguneraketak|Updates
Actualizar todos|Actualitza'ls tots|Eguneratu denak|Update all
Pulsa una vez: los equipos conectados reciben el aviso y los apagados, al encenderse.|Prem una vegada: els equips connectats reben l'avís i els apagats, en encendre's.|Sakatu behin: konektatutako gailuek abisua jasoko dute, eta itzalitakoek piztean.|Press once: online devices get the notice now, others when they switch on.
Todavía no hay instalador de Windows publicado en el servidor.|Encara no hi ha cap instal·lador de Windows publicat al servidor.|Oraindik ez dago Windows instalatzailerik zerbitzarian.|No Windows installer has been published on the server yet.
Instalador de Windows publicado: versión #|Instal·lador de Windows publicat: versió #|Windows instalatzailea argitaratuta: # bertsioa|Windows installer published: version #
No hay equipos conectados.|No hi ha equips connectats.|Ez dago gailu konektaturik.|No connected devices.
Cancelar avisos pendientes|Cancel·la els avisos pendents|Utzi zain dauden abisuak|Cancel pending notices
Los Chromebook se actualizan desde Google Play.|Els Chromebook s'actualitzen des de Google Play.|Chromebookak Google Play bidez eguneratzen dira.|Chromebooks update through Google Play.
Dónde necesita ayuda tu alumnado.|On necessita ajuda el teu alumnat.|Non behar duten laguntza zure ikasleek.|Where your students need help.
Actividades que más cuestan|Activitats que més costen|Zailenak diren jarduerak|Hardest activities
Sin datos de progreso que mostrar.|No hi ha dades de progrés.|Ez dago aurrerapen daturik.|No progress data to show.
Versiones instaladas|Versions instal·lades|Instalatutako bertsioak|Installed versions
Todavía no hay versiones registradas.|Encara no hi ha versions registrades.|Oraindik ez dago bertsiorik.|No versions recorded yet.
El progreso solo aparece si el centro ha activado su envío en Ajustes.|El progrés només apareix si el centre n'ha activat l'enviament en Ajustos.|Aurrerapena ikastetxeak Ezarpenetan bidaltzea gaitu badu bakarrik agertzen da.|Progress only appears if the school enabled sharing in Settings.
Documentos de tu centro y referencias oficiales. Es una ayuda, no asesoramiento jurídico.|Documents del centre i referències oficials. És una ajuda, no assessorament jurídic.|Ikastetxeko agiriak eta erreferentzia ofizialak. Laguntza da, ez aholkularitza juridikoa.|School documents and official references. Guidance only, not legal advice.
Documentos de tu centro|Documents del centre|Ikastetxeko agiriak|Your school documents
Informativo|Informatiu|Informaziorako|Information
No hay documentos publicados para este centro.|No hi ha documents publicats per a aquest centre.|Ez dago agiri argitaraturik ikastetxe honentzat.|No documents published for this school.
Referencias oficiales|Referències oficials|Erreferentzia ofizialak|Official references
Lista de comprobación|Llista de comprovació|Egiaztapen-zerrenda|Checklist
Personas con acceso|Persones amb accés|Sarbidea duten pertsonak|People with access
Cuentas asociadas a este centro.|Comptes associats a aquest centre.|Ikastetxe honi lotutako kontuak.|Accounts linked to this school.
Correo|Correu|Posta|Email
Rol|Rol|Rola|Role
Tus centros|Els teus centres|Zure ikastetxeak|Your schools
Añadir otro centro|Afegeix un altre centre|Gehitu beste ikastetxe bat|Add another school
Configuración común|Configuració comuna|Konfigurazio komuna|Shared settings
Se aplica a los equipos de este centro al actualizar su política.|S'aplica als equips del centre quan actualitzen la política.|Ikastetxeko gailuei aplikatzen zaie politika eguneratzean.|Applies to this school's devices when they refresh their policy.
Herramientas|Eines|Tresnak|Tools
Etapas|Etapes|Etapak|Stages
Actividades|Activitats|Jarduerak|Activities
Juegos|Jocs|Jolasak|Games
Biblioteca|Biblioteca|Liburutegia|Library
Infantil|Infantil|Haur Hezkuntza|Early years
Primaria|Primària|Lehen Hezkuntza|Primary
Uso e interfaz|Ús i interfície|Erabilera eta interfazea|Use and interface
Máximo de minutos por sesión (vacío = sin límite)|Màxim de minuts per sessió (buit = sense límit)|Saioko gehieneko minutuak (hutsik = mugarik ez)|Max minutes per session (empty = no limit)
Para el profesorado: hacerla con papel y lápiz|Per al professorat: fer-la amb paper i llapis|Irakasleentzat: paperez eta arkatzez egiteko|For teachers: do it on paper with a pencil
Ficha lista para imprimir o guardar en PDF.|Fitxa llesta per imprimir o guardar en PDF.|Inprimatzeko edo PDFn gordetzeko fitxa.|Worksheet ready to print or save as PDF.
Descargar ficha (PDF)|Baixa la fitxa (PDF)|Deskargatu fitxa (PDF)|Download worksheet (PDF)
Jugar ahora|Juga ara|Jolastu orain|Play now
Volver a Actividades|Torna a Activitats|Itzuli Jardueretara|Back to Activities
Placeta Junior Centros|Placeta Junior Centres|Placeta Junior Ikastetxeak|Placeta Junior Schools
Retos de programación para|Reptes de programació per a|Programazio erronkak|Coding challenges for
tu aula|la teva aula|zure gelarako|your classroom
Crea retos con requisitos que se comprueban solos, publícalos con un enlace o un código y mira cómo va tu clase. Tú tienes cuenta; tu alumnado, no la necesita.|Crea reptes amb requisits que es comproven sols, publica'ls amb un enllaç o un codi i mira com va la classe. Tu tens compte; l'alumnat no en necessita.|Sortu berez egiaztatzen diren erronkak, argitaratu esteka edo kode batekin eta ikusi gela nola doan. Zuk kontua duzu; ikasleek ez dute behar.|Create self-checking challenges, share them with a link or code and follow your class. You have an account; students do not need one.
Crear un reto|Crea un repte|Sortu erronka|Create a challenge
Dar de alta un centro|Dona d'alta un centre|Eman alta ikastetxe bat|Register a school
¿Ya tienes cuenta?|Ja tens compte?|Baduzu kontua?|Already registered?
Entra en tus centros|Entra als teus centres|Sartu zure ikastetxeetan|Go to your schools
Utilizar un bloque de inicio|Utilitzar un bloc d'inici|Hasierako bloke bat erabili|Use a start block
Añadir un título|Afegir un títol|Izenburu bat gehitu|Add a title
Añadir un párrafo|Afegir un paràgraf|Paragrafo bat gehitu|Add a paragraph
Insertar una imagen|Inserir una imatge|Irudi bat txertatu|Insert an image
Qué puedes hacer|Què pots fer|Zer egin dezakezu|What you can do
Crear retos|Crear reptes|Erronkak sortu|Create challenges
Bloques obligatorios, estilos, variables y efectos: todo con un formulario.|Blocs obligatoris, estils, variables i efectes: tot amb un formulari.|Nahitaezko blokeak, estiloak, aldagaiak eta efektuak: dena inprimaki batekin.|Required blocks, styles, variables and effects, all in one form.
Publicar|Publicar|Argitaratu|Publish
Enlace abierto o código de acceso. Tú decides.|Enllaç obert o codi d'accés. Tu decideixes.|Esteka irekia edo sarbide-kodea. Zuk erabaki.|Open link or access code. You decide.
Resultados|Resultats|Emaitzak|Results
Qué requisitos cuestan más y quién ha entregado.|Quins requisits costen més i qui ha entregat.|Zein baldintza diren zailenak eta nork entregatu duen.|Which goals are hardest and who has submitted.
Crea actividades de aula para Placeta Junior.|Crea activitats d'aula per a Placeta Junior.|Sortu gelako jarduerak Placeta Juniorrerako.|Create classroom activities for Placeta Junior.
Cinco tipos de reto|Cinc tipus de repte|Bost erronka mota|Five challenge types
Guiado|Guiat|Gidatua|Guided
El alumno sigue instrucciones paso a paso.|L'alumne segueix instruccions pas a pas.|Ikasleak urratsez urratseko argibideak jarraitzen ditu.|Students follow step-by-step instructions.
Obligatorio|Obligatori|Nahitaezkoa|Required
Debe utilizar determinados bloques.|Ha d'utilitzar determinats blocs.|Bloke jakin batzuk erabili behar ditu.|Certain blocks must be used.
Libre con objetivos|Lliure amb objectius|Librea helburuekin|Free with goals
Lo resuelve como quiera, cumpliendo requisitos.|Ho resol com vulgui, complint requisits.|Nahi bezala ebazten du, baldintzak beteta.|Solve it any way while meeting the goals.
Proyecto|Projecte|Proiektua|Project
Construye una web completa con varias condiciones.|Construeix una web completa amb diverses condicions.|Eraiki webgune oso bat hainbat baldintzarekin.|Build a complete website with several conditions.
Evaluación|Avaluació|Ebaluazioa|Assessment
El resultado se comprueba automáticamente al entregar.|El resultat es comprova automàticament en entregar.|Emaitza automatikoki egiaztatzen da entregatzean.|Checked automatically on submission.
Combínalos|Combina'ls|Konbinatu|Mix them
Cada centro mezcla las modalidades como necesite.|Cada centre mescla les modalitats com necessito.|Ikastetxe bakoitzak behar bezala nahasten ditu motak.|Each school mixes types as needed.
Sin cuentas de alumnado|Sense comptes d'alumnat|Ikasle-konturik gabe|No student accounts
Ver Placeta Junior Code|Veure Placeta Junior Code|Ikusi Placeta Junior Code|See Placeta Junior Code
Alta en Placeta Junior Education|Alta en Placeta Junior Education|Alta Placeta Junior Education-en|Join Placeta Junior Education
Empieza en tres pasos|Comença en tres passos|Hasi hiru urratsetan|Start in three steps
Elige tu perfil|Tria el teu perfil|Aukeratu zure profila|Choose your profile
Centro educativo o docente individual.|Centre educatiu o docent individual.|Ikastetxea edo irakasle indibiduala.|School or individual teacher.
Inicia sesión con Google|Inicia sessió amb Google|Hasi saioa Googlerekin|Sign in with Google
Usa la cuenta que quieres vincular al Studio.|Usa el compte que vols vincular al Studio.|Erabili Studiora lotu nahi duzun kontua.|Use the account you want linked to Studio.
Completa los datos|Completa les dades|Bete datuak|Fill in the details
Revisamos cada solicitud y te avisamos por correo.|Revisem cada sol·licitud i t'avisem per correu.|Eskaera bakoitza berrikusi eta postaz abisatzen dizugu.|We review each request and email you.
¿Cómo quieres registrarte?|Com vols registrar-te?|Nola erregistratu nahi duzu?|How do you want to register?
Elige la opción que corresponda. Después iniciarás sesión y completarás el formulario.|Tria l'opció corresponent. Després iniciaràs sessió i completaràs el formulari.|Aukeratu dagokiona. Gero saioa hasi eta inprimakia beteko duzu.|Pick one, then sign in and complete the form.
Centro educativo|Centre educatiu|Ikastetxea|School
Escuela, colegio u otra organización educativa|Escola, col·legi o altra organització educativa|Eskola edo beste hezkuntza-erakunde bat|School or other educational organisation
Docente individual|Docent individual|Irakasle indibiduala|Individual teacher
Crea una actividad para tu grupo|Crea una activitat per al teu grup|Sortu jarduera bat zure taldearentzat|Create an activity for your group
Autoría: Docente|Autoria: Docent|Egilea: Irakaslea|Author: Teacher
Mis actividades|Les meves activitats|Nire jarduerak|My activities
Crear actividad|Crear activitat|Sortu jarduera|Create activity
Editor|Editor|Editorea|Editor
Cómo funciona|Com funciona|Nola dabilen|How it works
+ Nueva actividad|+ Nova activitat|+ Jarduera berria|+ New activity
Todavía no tienes actividades guardadas.|Encara no tens activitats guardades.|Oraindik ez duzu jarduerarik gordeta.|No saved activities yet.
Crear mi primera actividad|Crear la primera activitat|Sortu nire lehen jarduera|Create my first activity
¿Cómo empiezas?|Com comences?|Nola hasiko zara?|How do you want to start?
Empezar en blanco|Començar en blanc|Hutsetik hasi|Start blank
Quiz rápido|Qüestionari ràpid|Galdetegi azkarra|Quick quiz
Preguntas para comprobar lo aprendido.|Preguntes per comprovar l'aprés.|Ikasitakoa egiaztatzeko galderak.|Questions to check learning.
Preguntas tipo test|Preguntes tipus test|Test motako galderak|Multiple choice
Une conceptos|Uneix conceptes|Lotu kontzeptuak|Match concepts
Relacionar parejas|Relacionar parelles|Bikoteak lotu|Match pairs
Lectura comprensiva|Lectura comprensiva|Irakurmena|Reading comprehension
Texto explicativo|Text explicatiu|Azalpen-testua|Explanation text
Vocabulario|Vocabulari|Hiztegia|Vocabulary
Sopa de letras|Sopa de lletres|Letra-zopa|Word search
Retos de programación|Reptes de programació|Programazio erronkak|Coding challenges
Conjunto de retos|Conjunt de reptes|Erronka-multzoa|Challenge set
Nuevo conjunto|Nou conjunt|Multzo berria|New set
Borrar conjunto|Esborrar conjunt|Ezabatu multzoa|Delete set
Nombre del conjunto|Nom del conjunt|Multzoaren izena|Set name
Probar como alumno|Provar com a alumne|Probatu ikasle gisa|Try as student
Retos|Reptes|Erronkak|Challenges
+ Añadir reto|+ Afegir repte|+ Gehitu erronka|+ Add challenge
Pinta el tablero|Pinta el tauler|Margotu taula|Paint the board
Meta|Meta|Helmuga|Goal
Moneda|Moneda|Txanpona|Coin
Roca|Roca|Harkaitza|Rock
Borrar|Esborrar|Ezabatu|Erase
Candela mira|Candela mira|Candela begira|Candela faces
Tamaño|Mida|Tamaina|Size
Bloques que puede usar|Blocs que pot usar|Erabil ditzakeen blokeak|Allowed blocks
Movimiento|Moviment|Mugimendua|Movement
Avanzar|Avançar|Aurrera|Forward
Retroceder|Retrocedir|Atzera|Back
Girar|Girar|Biratu|Turn
Saltar|Saltar|Salto egin|Jump
Lógica y control|Lògica i control|Logika eta kontrola|Logic and control
Repetir|Repetir|Errepikatu|Repeat
Repetir hasta la meta|Repetir fins a la meta|Errepikatu helmugaraino|Repeat until goal
Sonidos|Sons|Soinuak|Sounds
Sonido|So|Soinua|Sound
Objetivo|Objectiu|Helburua|Objective
Máximo de pasos|Màxim de passos|Gehieneko urratsak|Maximum steps
Título del reto|Títol del repte|Erronkaren izenburua|Challenge title
Misión|Missió|Misioa|Mission
Pista|Pista|Laguntza|Hint
Etapa|Etapa|Etapa|Stage
Dificultad|Dificultat|Zailtasuna|Difficulty
Crea tu web con|Crea la teva web amb|Sortu zure webgunea|Build your website with
bloques|blocs|blokeekin|blocks
Empezar el primer reto|Començar el primer repte|Hasi lehen erronka|Start the first challenge
Taller libre|Taller lliure|Tailer librea|Free workshop
Ver todos los retos|Veure tots els reptes|Ikusi erronka guztiak|All challenges
Al abrir la página|En obrir la pàgina|Orria irekitzean|When the page opens
Título|Títol|Izenburua|Title
Párrafo|Paràgraf|Paragrafoa|Paragraph
Imagen|Imatge|Irudia|Image
Botón|Botó|Botoia|Button
Color de fondo|Color de fons|Atzeko kolorea|Background colour
Elige tu nivel|Tria el teu nivell|Aukeratu maila|Choose your level
Abre tu reto|Obri el repte|Ireki erronka|Open your challenge
Construye|Construeix|Eraiki|Build
Mira los requisitos|Mira els requisits|Begiratu baldintzak|Check the goals
¡Enhorabuena!|Enhorabona!|Zorionak!|Well done!
¿Tienes un código?|Tens un codi?|Kode bat duzu?|Got a code?
Escribe el código del reto que te ha dado tu profe.|Escriu el codi del repte que t'ha donat el professorat.|Idatzi irakasleak emandako kodea.|Enter the code your teacher gave you.
Abrir reto|Obrir repte|Ireki erronka|Open challenge
Abrir el taller|Obrir el taller|Ireki tailerra|Open the workshop
Retos abiertos|Reptes oberts|Erronka irekiak|Open challenges
Empezar|Començar|Hasi|Start
Crea tu primera página web|Crea la primera pàgina web|Sortu zure lehen webgunea|Make your first web page
Mi página paso a paso|La meva pàgina pas a pas|Nire orria urratsez urrats|My page step by step
Un botón que responde|Un botó que respon|Erantzuten duen botoia|A button that answers
Misiones de Candela|Missions de Candela|Candelaren misioak|Candela missions
¿Eres docente?|Eres docent?|Irakaslea zara?|Are you a teacher?
Entra con tu cuenta de centro|Entra amb el compte del centre|Sartu ikastetxeko kontuarekin|Sign in with your school account
Acceder|Accedir|Sartu|Sign in
Mi primer proyecto|El meu primer projecte|Nire lehen proiektua|My first project
Ideas que usas|Idees que uses|Erabiltzen dituzun ideiak|Ideas you use
Secuencia|Seqüència|Sekuentzia|Sequence
Evento|Esdeveniment|Gertaera|Event
Diseño|Disseny|Diseinua|Design
Agrupar|Agrupar|Taldekatu|Group
Mis proyectos|Els meus projectes|Nire proiektuak|My projects
Nombre del proyecto|Nom del projecte|Proiektuaren izena|Project name
Nivel de bloques|Nivell de blocs|Bloke maila|Block level
Nuevo|Nou|Berria|New
Duplicar|Duplicar|Bikoiztu|Duplicate
Descargar página|Baixar pàgina|Deskargatu orria|Download page
Tus bloques|Els teus blocs|Zure blokeak|Your blocks
Eventos|Esdeveniments|Gertaerak|Events
Estructura|Estructura|Egitura|Layout
Acciones|Accions|Ekintzak|Actions
Al pulsar|En prémer|Sakatzean|When pressed
Toca un bloque para añadirlo, o arrástralo al programa.|Toca un bloc per afegir-lo o arrossega'l al programa.|Ukitu bloke bat gehitzeko, edo arrastatu programara.|Tap a block to add it, or drag it in.
Tu página|La teva pàgina|Zure orria|Your page
Empezar de nuevo|Començar de nou|Berriro hasi|Start over
Tu programa está vacío. Empieza con «Al abrir la página».|El programa està buit. Comença amb «En obrir la pàgina».|Programa hutsik dago. Hasi «Orria irekitzean» blokearekin.|Your program is empty. Start with “When the page opens”.
Arrastra bloques, mira cómo aparece tu página y cumple los retos. Sin cuentas: no pedimos nombre, ni correo, ni contraseña.|Arrossega blocs, mira com apareix la pàgina i compleix els reptes. Sense comptes: no demanem nom, correu ni contrasenya.|Arrastatu blokeak, ikusi orria nola agertzen den eta bete erronkak. Konturik gabe: ez dugu izenik, postarik ez pasahitzik eskatzen.|Drag blocks, watch your page appear and beat the challenges. No accounts: no name, email or password.
Pocos bloques, colores grandes y pasos guiados. Tu primera página web en minutos.|Pocs blocs, colors grans i passos guiats. La primera pàgina web en minuts.|Bloke gutxi, kolore handiak eta urrats gidatuak. Zure lehen webgunea minututan.|Few blocks, big colours and guided steps. Your first web page in minutes.
Cajas, listas, repeticiones y botones que responden. Proyectos de verdad.|Caixes, llistes, repeticions i botons que responen. Projectes de veritat.|Kutxak, zerrendak, errepikapenak eta erantzuten duten botoiak. Benetako proiektuak.|Boxes, lists, loops and buttons that respond. Real projects.
Con el enlace o el código que te dé tu profe, por ejemplo|Amb l'enllaç o el codi que et done el professorat, per exemple|Irakasleak emandako estekarekin edo kodearekin, adibidez|With the link or code from your teacher, for example
Cuelga los bloques de «Al abrir la página». Los bloques sueltos no cuentan.|Penja els blocs d'«En obrir la pàgina». Els blocs solts no compten.|Lotu blokeak «Orria irekitzean» blokeari. Bloke solteek ez dute balio.|Attach blocks under “When the page opens”. Loose blocks do not count.
Se marcan solos cuando tu programa de verdad lo cumple.|Es marquen sols quan el programa ho compleix de veritat.|Berez markatzen dira zure programak benetan betetzen dituenean.|They tick themselves when your program really meets them.
Al superarlo te lo celebramos y tu progreso se guarda en tu navegador.|En superar-lo ho celebrem i el progrés es guarda al navegador.|Gainditzean ospatu egingo dugu eta aurrerapena nabigatzailean gordeko da.|We celebrate when you finish, and progress is saved in your browser.
Crea misiones con bloques, como en Scratch. Pinta el tablero, elige los bloques que puede usar el alumnado y prueba el reto tal como lo verá.|Crea missions amb blocs, com en Scratch. Pinta el tauler, tria els blocs que pot usar l'alumnat i prova el repte tal com el veurà.|Sortu misioak blokeekin, Scratch-en bezala. Margotu taula, aukeratu ikasleek erabil ditzaketen blokeak eta probatu erronka.|Create block missions, Scratch style. Paint the board, choose the allowed blocks and try it as students will see it.
Pinta el tablero y elige los bloques. Se guarda solo.|Pinta el tauler i tria els blocs. Es guarda sol.|Margotu taula eta aukeratu blokeak. Berez gordetzen da.|Paint the board and pick blocks. Saves automatically.
Un conjunto tiene hasta 12 retos. Se juegan en orden.|Un conjunt té fins a 12 reptes. Es juguen en ordre.|Multzo batek 12 erronka izan ditzake gehienez. Ordenan jokatzen dira.|A set holds up to 12 challenges, played in order.
Tus proyectos se guardan solo en este navegador. Descarga una copia o la página para llevártelos.|Els projectes es guarden només en aquest navegador. Baixa una còpia o la pàgina per emportar-te'ls.|Proiektuak nabigatzaile honetan bakarrik gordetzen dira. Deskargatu kopia bat edo orria eramateko.|Projects are saved only in this browser. Download a copy or the page to keep them.
Guardar copia (.json)|Guardar còpia (.json)|Gorde kopia (.json)|Save copy (.json)
Abrir copia|Obrir còpia|Ireki kopia|Open copy
`;
  var T = new Map();
  D.trim().split('\n').forEach(function (l) { var p = l.split('|'); T.set(p[0], p[col]); });
  function tr(s) {
    var t = s.trim(); if (!t) return null;
    var r = T.get(t.replace(/\s+/g, ' '));
    if (r === undefined && window.PJTraducciones) { var m = PJTraducciones.tr(t.replace(/\s+/g, ' '), idi); if (m) r = m; }
    if (r === undefined) {
      var nums = t.match(/\d+(?:[.,]\d+)*/g); if (!nums) return null;
      r = T.get(t.replace(/\d+(?:[.,]\d+)*/g, '#')); if (r === undefined) return null;
      var i = 0; r = r.replace(/#/g, function () { return nums[i++]; });
    }
    return s.replace(t, function () { return r; });
  }
  var PROPIO = '.kp-stage, #print-worksheet, .st-card, .rt-proyectos, .cp-alumno-datos';
  var ATRS = ['placeholder', 'aria-label', 'title'];
  function nodo(n) {
    if (n.nodeType === 3) { if (n.parentElement && n.parentElement.closest(PROPIO)) return; var r = tr(n.nodeValue); if (r !== null && r !== n.nodeValue) n.nodeValue = r; return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) return;
    if (n.matches(PROPIO)) return; // el contenido de las actividades no se toca
    ATRS.forEach(function (a) { var v = n.getAttribute(a), x = v && tr(v); if (x && x !== v) n.setAttribute(a, x); });
    for (var c = n.firstChild; c; c = c.nextSibling) nodo(c);
  }
  var confirmar = window.confirm.bind(window);
  window.confirm = function (m) { return confirmar(tr(String(m)) || m); };
  function iniciar() {
    nodo(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'childList') m.addedNodes.forEach(nodo); else nodo(m.target); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRS });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
