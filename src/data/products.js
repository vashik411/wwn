import barbedWireImage from '../assets/products/barbed-wire.png'
import bindingWireImage from '../assets/products/binding-wire.jpeg'
import chainLinkImage from '../assets/products/chain-link-mesh.png'
import stayWireImage from '../assets/products/stay-wire.png'
import fencingStoneImage from '../assets/products/fencing-stone.png'
import { meshSizes } from './meshSizes.js'

export const fencingProducts = [
  {
    id: 'chain-link-wire-netting',
    name: 'Chain Link Wire Netting',
    description: 'Durable and versatile chain link fencing solutions suitable for residential properties, agricultural land, commercial spaces and industrial applications.',
    image: chainLinkImage,
    imageAlt: 'Close view of galvanized chain link wire mesh.',
    meshSizes,
    featured: true,
  },
  {
    id: 'fencing-stone',
    name: 'Fencing Stone',
    description: 'Concrete fencing posts and related boundary fencing materials for property and land fencing applications.',
    image: fencingStoneImage,
    imageAlt: 'Concrete posts supporting a completed chain link fence at a property.',
  },
  {
    id: 'barbed-wire',
    name: 'Barbed Wire',
    description: 'A practical fencing material for boundary protection and property fencing applications.',
    image: barbedWireImage,
    imageAlt: 'Coiled barbed wire arranged along a boundary wall.',
    photoCredit: {
      creator: 'len.metson',
      title: 'Barbed wire coils',
      source: 'https://www.flickr.com/photos/162765932@N05/33580800428',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    },
  },
  {
    id: 'stay-wire',
    name: 'Stay Wire',
    description: 'Wire material used in fencing applications where support and tensioning requirements need to be considered.',
    image: stayWireImage,
    imageAlt: 'Steel wire coils loaded on a freight rail car.',
    photoCredit: {
      creator: 'darrenhood799',
      title: 'Steel wire coils in box wagons',
      source: 'https://www.flickr.com/photos/200413339@N04/55540089338',
      license: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    },
  },
  {
    id: 'binding-wire',
    name: 'Binding Wire',
    description: 'Wire material suitable for binding and related fencing installation requirements.',
    image: bindingWireImage,
    imageAlt: 'Steel wire coils stacked at a construction supply yard.',
    photoCredit: {
      creator: 'nenadstojkovicart',
      title: 'Steel wire coils and wrapped pallets at construction supply yard',
      source: 'https://www.flickr.com/photos/202846129@N03/54552184912',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    },
  },
]
