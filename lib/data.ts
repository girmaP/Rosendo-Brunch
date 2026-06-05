import { Coffee, Croissant, CakeSlice, ShoppingBag, Leaf, Users, CalendarDays, MessageSquare, Settings, Shield, BarChart3, Package, UserCog, LayoutDashboard, Mail } from 'lucide-react';
import { img } from './images';
export const nav=['Inicio','Nosotros','Carta','Take Away','Reservas','Contacto'];
export const menuItems=[
{slug:'tostada-aguacate',name:'Tostada de aguacate',cat:'Desayunos',price:'9,90 €',desc:'Aguacate, huevo poché, semillas, cherry asado y pan artesanal.',image:img.avocado,tags:['bestseller','artesanal']},
{slug:'rosendo-brunch',name:'Rosendo Brunch',cat:'Brunch',price:'14,50 €',desc:'Huevos revueltos, bacon crujiente, aguacate, tomate asado, pan y mantequilla.',image:img.bowl,tags:['especialidad']},
{slug:'pancakes-rosendo',name:'Pancakes Rosendo',cat:'Brunch',price:'11,50 €',desc:'Pancakes caseros con fruta de temporada, crema de pistacho y miel.',image:img.pancakes,tags:['bestseller']},
{slug:'french-toast',name:'French Toast',cat:'Brunch',price:'11,90 €',desc:'Torrija de brioche con yogur, fruta fresca y sirope de arce.',image:img.hero,tags:['artesanal']},
{slug:'croissant-artesanal',name:'Croissant artesanal',cat:'Dulces',price:'2,60 €',desc:'Croissant de mantequilla horneado cada mañana.',image:img.croissant,tags:['artesanal']},
{slug:'tarta-queso',name:'Tarta de queso',cat:'Dulces',price:'4,50 €',desc:'Cremosa, horneada y acabada con frutos rojos.',image:img.cheesecake,tags:['bestseller']},
{slug:'bowl-healthy',name:'Bowl Healthy',cat:'Desayunos',price:'6,90 €',desc:'Yogur, granola casera, fruta de temporada y miel.',image:img.bowl,tags:['healthy','gluten free']},
{slug:'cafe-latte',name:'Café latte',cat:'Bebidas',price:'2,60 €',desc:'Café de especialidad con leche cremosa.',image:img.coffee,tags:['take away']}
];
export const categories=[['Desayunos',Coffee],['Brunch',Croissant],['Dulces',CakeSlice],['Take Away',ShoppingBag],['Extras',Leaf],['Bebidas',Coffee]] as const;
export const adminSections=[
['Dashboard','/admin',LayoutDashboard],['Reservas','/admin/reservas',CalendarDays],['Pedidos Take Away','/admin/pedidos-take-away',ShoppingBag],['Clientes','/admin/clientes',Users],['Productos','/admin/productos',Package],['Mensajes','/admin/mensajes',Mail],['Opiniones','/admin/opiniones',MessageSquare],['Usuarios','/admin/usuarios',UserCog],['Reportes','/admin/reportes',BarChart3],['Ajustes','/admin/ajustes',Settings],['Configuración','/admin/configuracion',Shield]
] as const;
// Las métricas del panel se calculan desde la actividad real registrada por la web.
