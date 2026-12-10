import {labReferences} from './lab-references.mjs';
// Original educational content and schematic coordinates, not personal health models.
export const reproductionSources=[
 {title:'OpenStax: reproductive anatomy and gametogenesis',url:'https://openstax.org/books/biology-2e/pages/43-3-human-reproductive-anatomy-and-gametogenesis'},
 {title:'OpenStax: hormonal control of reproduction',url:'https://openstax.org/books/biology-2e/pages/43-4-hormonal-control-of-human-reproduction'},
 {title:'OpenStax: pregnancy and birth',url:'https://openstax.org/books/biology-2e/pages/43-5-human-pregnancy-and-birth'},
 {title:'NHS: periods and cycle variation',url:'https://www.nhs.uk/conditions/periods/'},
 {title:'WHO: sexually transmitted infections',url:'https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)'}
];
const part=(id,name,description,advanced,x,y)=>({id,name,description,advanced,x,y});
export const reproductiveStructures={
 male:[
  part('testis','Testis','Produces sperm and the hormone testosterone.','Sperm develop in seminiferous tubules. Sertoli cells support developing germ cells; Leydig cells produce testosterone.',215,298),
  part('epididymis','Epididymis','A coiled tube where sperm mature and are stored before transport.','Maturation here is distinct from sperm production in seminiferous tubules. Sperm subsequently enter the vas deferens.',241,270),
  part('vas','Vas deferens','Carries sperm from the epididymis towards the ejaculatory duct.','Muscular contractions move sperm along this duct; it does not produce sperm or urine.',205,120),
  part('vesicle','Seminal vesicle','Adds fluid to semen that helps support sperm.','Seminal-vesicle secretion contributes nutrients, including fructose. Sperm plus accessory-gland secretions form semen.',337,130),
  part('prostate','Prostate gland','Adds secretions to semen below the bladder.','The ejaculatory ducts pass through this gland to join the urethra. Its secretions contribute to semen, not sperm production.',292,199),
  part('bulbourethral','Bulbourethral gland','Adds a lubricating secretion to the reproductive passage.','These small accessory glands release mucus-like fluid into the urethra. They are separate from the testes and prostate.',285,235),
  part('urethra','Urethra','A passage through which semen or urine can leave the body at different times.','The urinary and reproductive pathways share this exit passage in the typical male system; urine is made by the kidneys, not the testes.',186,226),
  part('penis','Penis','An external organ containing the urethra through which semen can be delivered.','It contains erectile tissues. Reproductive function should be distinguished from the sperm-producing role of the testes.',125,246),
  part('scrotum','Scrotum','A pouch that contains the testes and helps regulate their temperature.','Testicular temperature regulation supports sperm production. The scrotum itself does not produce sperm.',205,331)
 ],
 female:[
  part('ovary','Ovary','Contains developing egg cells and produces reproductive hormones.','Follicles contain developing oocytes. Ovarian cells produce oestrogens and progesterone at different stages of the ovarian cycle.',125,152),
  part('fimbriae','Fimbriae','Finger-like structures near an ovary that help guide the released oocyte towards the tube.','The ovary is not joined to the tube by a sealed pipe; the fimbrial region helps collect the ovulated oocyte.',157,113),
  part('oviduct','Fallopian tube / oviduct','Carries an oocyte towards the uterus; fertilisation usually occurs in a tube.','Cilia and muscular activity help transport the oocyte or early embryo. The ampulla is the usual fertilisation region.',220,104),
  part('uterus','Uterus','A muscular organ in which an implanted embryo can develop.','The muscular uterine wall and its lining have different functions. Uterine muscle contracts during labour.',339,177),
  part('endometrium','Endometrium','The inner lining of the uterus; it changes during the menstrual cycle.','Oestrogen supports rebuilding of the lining; progesterone supports a secretory lining. Implantation takes place in this tissue.',301,222),
  part('cervix','Cervix','The lower, narrow part of the uterus that opens into the vagina.','Cervical mucus changes across the cycle. The cervix dilates during labour; it is not the site of egg production.',300,279),
  part('vagina','Vagina','A muscular canal connecting the cervix with the exterior.','Menstrual fluid leaves through this canal. It is distinct from the urethra and from the external genital structures called the vulva.',300,324),
  part('vulva','Vulva','The collective name for the external female genital structures.','The vulva includes the labia and clitoris. It is not another name for the internal vaginal canal.',473,287),
  part('clitoris','Clitoris','A sensitive external reproductive structure, distinct from the urethral and vaginal openings.','Much of this organ lies internally. Its external glans is shown only in the separate schematic inset, not within the uterine diagram.',473,249)
 ]
};
export const spermPath=['Testis','Epididymis','Vas deferens','Ejaculatory duct','Urethra'];
export const developmentStages=[
 {id:'gametes',title:'Gametes',text:'A sperm and an oocyte each normally carry 23 chromosomes. They are specialised reproductive cells.',advanced:'Meiosis reduces the chromosome number; the cells differ in size, cytoplasm and adaptations. A human sperm has a head, midpiece and flagellum.'},
 {id:'fertilisation',title:'Fertilisation',text:'A sperm fuses with an oocyte, usually in a fallopian tube, forming a zygote.',advanced:'Fusion of the genetic material restores the usual diploid chromosome number of 46. The secondary oocyte completes meiosis II following sperm entry.'},
 {id:'cleavage',title:'Cleavage',text:'The zygote divides into more cells as it moves towards the uterus.',advanced:'Early mitotic divisions increase cell number without a comparable increase in the overall size of the early embryo.'},
 {id:'blastocyst',title:'Blastocyst',text:'The developing cell group becomes a blastocyst with an inner cell mass and an outer cell layer.',advanced:'The inner cell mass contributes to the embryo; outer trophoblast tissue contributes to the interface with maternal tissues.'},
 {id:'implantation',title:'Implantation',text:'The blastocyst attaches to and becomes embedded in the uterine lining.',advanced:'This event is distinct from fertilisation. Early embryonic signals, including hCG, help maintain corpus-luteum hormone support.'},
 {id:'placenta',title:'Placenta and development',text:'The placenta supports exchange of oxygen, nutrients and wastes between maternal and developing fetal systems.',advanced:'Maternal and fetal blood normally remain in separate circulations. Exchange occurs across placental tissues; the barrier does not block every harmful substance.'},
 {id:'birth',title:'Birth',text:'Labour involves uterine contractions, opening of the cervix, birth of the baby and delivery of the placenta.',advanced:'Oxytocin-related positive feedback helps strengthen contractions during labour. This differs from the negative-feedback control used in many hormone pathways.'}
];
export const pubertyNotes=[
 {title:'Changes shared across puberty',text:'Growth, body hair, skin changes and emotional changes can occur. Their timing and extent vary. Puberty is a gradual biological transition, not a test of maturity or personal worth.'},
 {title:'Typical male changes',text:'Testes and other reproductive organs develop, sperm production begins, and voice and hair patterns may change. The brain, pituitary and testes communicate through hormones.'},
 {title:'Typical female changes',text:'Breasts and reproductive organs develop and menstrual cycles can begin. Cycles may vary, especially during adolescence. A menstrual period is a biological process, not an illness or evidence of wrongdoing.'}
];
export const healthTopics=[
 {title:'Care, hygiene and respect',text:'Use clean menstrual materials and follow their instructions. Washing hands and caring for the external body support hygiene. Respect others’ privacy and never tease someone about puberty or body differences.'},
 {title:'Consent and personal boundaries',text:'Everyone has a right to personal boundaries and respectful treatment. A classroom activity never requires sharing personal sexual experiences, photographs or private health information.'},
 {title:'Infections and reliable help',text:'Some sexually transmitted infections cause few or no symptoms. Appearance alone cannot show whether an infection is present. Seek reliable information, confidential support and appropriate testing from a qualified health professional.'},
 {title:'Pregnancy prevention and STI prevention',text:'These are related but different goals. Correct, consistent condom use reduces the risk of many STIs and pregnancy, but does not remove every risk. Other contraceptive methods may prevent pregnancy without protecting against STIs. Individual choices and clinical questions need qualified guidance.'}
];
export const hormonePathways=[
 {title:'Brain–pituitary signal',text:'The hypothalamus releases GnRH, which stimulates the anterior pituitary to release FSH and LH.'},
 {title:'Male hormone control',text:'FSH acts through Sertoli cells to support spermatogenesis. LH stimulates Leydig cells to produce testosterone. Testosterone and inhibin contribute to negative feedback in the control system.'},
 {title:'Female hormone control',text:'FSH supports follicular development. Sustained high oestrogen near the end of the follicular phase can promote an LH surge. LH supports ovulation and formation of the corpus luteum.'},
 {title:'After ovulation',text:'The corpus luteum produces progesterone and oestrogens. If pregnancy is not established, its hormone output falls and the uterine lining is shed in a new cycle.'}
];
export function cycleAtDay(day){
 if(!Number.isInteger(day)||day<1||day>28)throw new RangeError('Choose an illustrative cycle day from 1 to 28.');
 const phase=day<=5?'Menstruation':day<14?'Follicular / proliferative phase':day===14?'Illustrative ovulation':'Luteal / secretory phase';
 const text=day<=5?'Part of the uterine lining is shed; day 1 marks the start of this teaching cycle.':day<14?'An ovarian follicle develops while the uterine lining rebuilds.':day===14?'This illustration places oocyte release on day 14. Actual ovulation timing varies.':'The corpus luteum supports hormone production and the uterine lining. In this non-pregnancy illustration, hormones fall near the cycle end.';
 const bump=(centre,width)=>Math.exp(-.5*((day-centre)/width)**2);
 return {day,phase,text,oestrogen:.12+.7*bump(12,2.8)+.35*bump(21,3),progesterone:.08+.82*bump(21,3.2),lh:.08+.92*bump(14,1),fsh:.12+.24*bump(3,2.5)+.18*bump(13,1.7),lining:day<=5?Math.max(.18,.85-day*.13):Math.min(.95,.18+(day-5)*.045)};
}
export const gametogenesis={
 sperm:[{title:'Primary spermatocyte',chromosomes:46,text:'A diploid cell enters meiosis after DNA replication.'},{title:'After meiosis I',chromosomes:23,text:'Homologous chromosomes separate, producing haploid secondary spermatocytes. Each chromosome still has two chromatids.'},{title:'After meiosis II',chromosomes:23,text:'Sister chromatids separate. Four haploid spermatids can result from one primary spermatocyte.'},{title:'Differentiation',chromosomes:23,text:'Spermatids change shape to form sperm with a head, midpiece and flagellum; further maturation occurs in the epididymis.'}],
 oocyte:[{title:'Primary oocyte',chromosomes:46,text:'A diploid primary oocyte begins meiosis before birth and pauses in prophase I.'},{title:'After meiosis I',chromosomes:23,text:'Unequal division forms a large secondary oocyte and a smaller polar body. Chromosomes still have two chromatids.'},{title:'At ovulation',chromosomes:23,text:'The released cell is normally a secondary oocyte paused in meiosis II, not one of four equal eggs.'},{title:'After sperm entry',chromosomes:23,text:'Completion of meiosis II produces the mature egg nucleus and another polar body. Genetic material from the two gametes then combines.'}]
};
export const reproductionQuestions=[
 {id:'r-testis',stages:['JHS','SHS'],prompt:'Where are sperm produced?',options:['Testes','Prostate','Urinary bladder'],answer:'Testes',explanation:'The testes contain sperm-producing tissue; accessory glands contribute fluids.'},
 {id:'r-epididymis',stages:['JHS','SHS'],prompt:'Which structure is associated with sperm maturation after leaving the testis?',options:['Epididymis','Uterus','Seminal vesicle'],answer:'Epididymis',explanation:'The epididymis supports further sperm maturation and storage.'},
 {id:'r-ovary',stages:['JHS','SHS'],prompt:'Which organ contains ovarian follicles?',options:['Ovary','Cervix','Vagina'],answer:'Ovary',explanation:'Ovarian follicles contain developing oocytes.'},
 {id:'r-fertilisation',stages:['JHS','SHS'],prompt:'Where does human fertilisation usually occur?',options:['Fallopian tube / oviduct','Vagina','Endometrium'],answer:'Fallopian tube / oviduct',explanation:'Fertilisation usually occurs in a tube; implantation occurs later in the uterine lining.'},
 {id:'r-implantation',stages:['JHS','SHS'],prompt:'Implantation occurs in which tissue?',options:['Endometrium','Epididymis','Ovary surface'],answer:'Endometrium',explanation:'The blastocyst embeds in the uterine lining, called the endometrium.'},
 {id:'r-cycle',stages:['JHS','SHS'],prompt:'Does every person ovulate on day 14?',options:['No; actual timing varies','Yes, without exception','Only if a diagram says so'],answer:'No; actual timing varies',explanation:'Day 14 is a teaching example, not a personal fertility prediction.'},
 {id:'r-gametes',stages:['JHS','SHS'],prompt:'How many chromosomes does a typical human gamete carry?',options:['23','46','92'],answer:'23',explanation:'The usual haploid number is 23; fertilisation restores a diploid set.'},
 {id:'r-blood',stages:['SHS'],prompt:'Which statement describes placental exchange accurately?',options:['Maternal and fetal blood normally remain in separate circulations','The two blood supplies always mix freely','The placenta blocks every harmful substance'],answer:'Maternal and fetal blood normally remain in separate circulations',explanation:'Materials exchange across placental tissues; the barrier is selective, not absolute.'},
 {id:'r-lh',stages:['SHS'],prompt:'Which hormonal event is associated with ovulation?',options:['An LH surge','Complete absence of pituitary hormones','A permanent fall in all hormones'],answer:'An LH surge',explanation:'In the teaching model, the LH surge supports oocyte release and corpus-luteum formation.'},
 {id:'r-oogenesis',stages:['SHS'],prompt:'Does one primary oocyte normally yield four equal functional egg cells?',options:['No; division is unequal and produces polar bodies','Yes, four equal eggs','It produces four sperm'],answer:'No; division is unequal and produces polar bodies',explanation:'Oogenesis retains most cytoplasm in one developing egg cell.'},
 {id:'r-fsh',stages:['SHS'],prompt:'In the testes, FSH mainly supports sperm development through which cells?',options:['Sertoli cells','Red blood cells','Uterine lining cells'],answer:'Sertoli cells',explanation:'FSH acts on Sertoli cells; LH stimulates testosterone-producing Leydig cells.'}
];
export const reproductionExperiments=['JHS','SHS'].map(level=>{
 const id='human-reproduction-'+level.toLowerCase();return {id,subject:'Biology',title:'Human reproduction: '+level,description:level==='JHS'?'Male and female structures, puberty, gametes, cycles and development.':'Male and female systems, gametogenesis, hormonal feedback and development.',objective:'Explore male and female human reproductive systems at '+level+' learning depth.',module:'reproduction',learningStage:level,stages:[level],curriculumAlignment:level==='JHS'?'requested-extension-awaiting-mapping':'topic-mapping-pending',keywords:['human reproduction','reproductive system','puberty','menstrual','fertilisation','fertilization'],question:'Where does fertilisation usually occur in humans?',options:['Fallopian tube / oviduct','Urinary bladder','Vagina'],answer:'Fallopian tube / oviduct',feedback:'Fertilisation usually occurs in a tube. Implantation happens later in the endometrium.',source:reproductionSources[0].url,references:labReferences[id]||[],reviewStatus:'awaiting-educator-review',activityType:'Interactive anatomy and process module'};
});
